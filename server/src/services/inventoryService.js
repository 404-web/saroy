// Warehouse: recipe-based stock deduction, low-stock alerts and automatic stop-list.
import { prisma } from '../db.js';
import { badRequest, notFound } from '../utils/httpError.js';
import { emitTo } from '../socket/emit.js';
import { notifyRole } from './notificationService.js';
import { logAudit } from './auditService.js';

const round = (n) => Math.round(n * 1000) / 1000;
const STAFF_ROOMS = ['role:MANAGER', 'role:DIRECTOR', 'role:CHEF'];

export const isLow = (i) => i.stock <= i.minStock;

function emitIngredient(ingredient) {
  emitTo(STAFF_ROOMS, 'inventory:updated', { ingredient: { ...ingredient, isLow: isLow(ingredient) } });
}

async function setDishAvailability(dish, isAvailable, autoStopped) {
  const item = await prisma.menuItem.update({ where: { id: dish.id }, data: { isAvailable, autoStopped } });
  emitTo('public', 'menu:updated', { menuItemId: item.id, isAvailable: item.isAvailable });
  return item;
}

// A dish can be cooked if every ingredient covers at least one portion.
async function canCook(menuItemId) {
  const recipe = await prisma.recipeItem.findMany({ where: { menuItemId }, include: { ingredient: true } });
  return recipe.every((r) => r.ingredient.stock + 1e-9 >= r.amount);
}

// Re-evaluates every dish that uses one of the given ingredients:
// out of stock → auto stop-list; restocked → lifted (only if the stop was automatic).
export async function refreshDishesFor(ingredientIds) {
  if (!ingredientIds.length) return { stopped: [], resumed: [] };
  const dishes = await prisma.menuItem.findMany({
    where: { recipe: { some: { ingredientId: { in: ingredientIds } } } },
    select: { id: true, name: true, isAvailable: true, autoStopped: true },
  });
  const stopped = [];
  const resumed = [];
  for (const d of dishes) {
    const ok = await canCook(d.id);
    if (!ok && d.isAvailable) {
      await setDishAvailability(d, false, true);
      stopped.push(d.name);
    } else if (ok && !d.isAvailable && d.autoStopped) {
      await setDishAvailability(d, true, false);
      resumed.push(d.name);
    }
  }
  if (stopped.length) {
    await notifyRole('MANAGER', {
      type: 'SYSTEM', title: 'Mahsulot tugadi — stop-list',
      body: `${stopped.join(', ')} vaqtincha menyudan olindi`, link: '/menejer/ombor',
    });
    await notifyRole('CHEF', {
      type: 'SYSTEM', title: 'Stop-list yangilandi', body: `${stopped.join(', ')} — mahsulot yetarli emas`, link: '/oshxona/stop-list',
    });
  }
  return { stopped, resumed };
}

async function move(tx, ingredient, delta, { type, orderId = null, userId = null, note = null }) {
  const stock = round(Math.max(0, ingredient.stock + delta));
  const updated = await tx.ingredient.update({ where: { id: ingredient.id }, data: { stock } });
  await tx.stockMovement.create({
    data: { ingredientId: ingredient.id, type, amount: round(stock - ingredient.stock), balance: stock, orderId, userId, note },
  });
  return updated;
}

// Called when the chef starts cooking: ingredients are consumed per recipe × quantity.
export async function consumeForOrder(order, by) {
  const items = await prisma.orderItem.findMany({
    where: { orderId: order.id },
    include: { menuItem: { include: { recipe: { include: { ingredient: true } } } } },
  });
  const need = new Map(); // ingredientId → amount
  for (const it of items) {
    for (const r of it.menuItem.recipe) need.set(r.ingredientId, (need.get(r.ingredientId) ?? 0) + r.amount * it.quantity);
  }
  if (!need.size) return [];
  const before = await prisma.ingredient.findMany({ where: { id: { in: [...need.keys()] } } });
  const updated = await prisma.$transaction(async (tx) => {
    const out = [];
    for (const ing of before) {
      out.push(await move(tx, ing, -need.get(ing.id), { type: 'OUT', orderId: order.id, userId: by?.id, note: order.code }));
    }
    return out;
  });
  const crossedLow = updated.filter((u) => isLow(u) && !isLow(before.find((b) => b.id === u.id)));
  for (const u of updated) emitIngredient(u);
  if (crossedLow.length) {
    await notifyRole('MANAGER', {
      type: 'SYSTEM', title: 'Omborda kam qoldi',
      body: crossedLow.map((u) => `${u.name}: ${u.stock} ${u.unit}`).join(', '), link: '/menejer/ombor',
    });
  }
  await refreshDishesFor(updated.map((u) => u.id));
  return updated;
}

const MOVE_SIGN = { IN: 1, WASTE: -1 };

// Manual movement from the warehouse page: IN (kirim), WASTE (hisobdan chiqarish), ADJUST (inventarizatsiya — sets exact stock).
export async function manualMovement(ingredientId, by, { type, amount, note }) {
  const ing = await prisma.ingredient.findUnique({ where: { id: ingredientId } });
  if (!ing) throw notFound('Mahsulot topilmadi');
  const delta = type === 'ADJUST' ? amount - ing.stock : MOVE_SIGN[type] * amount;
  if (type === 'WASTE' && amount > ing.stock + 1e-9) throw badRequest("Omborda buncha mahsulot yo'q");
  const updated = await prisma.$transaction((tx) => move(tx, ing, delta, { type, userId: by.id, note }));
  await logAudit(by.id, 'STOCK_MOVEMENT', 'Ingredient', ing.id, { name: ing.name, type, amount, stock: updated.stock });
  emitIngredient(updated);
  const dishes = await refreshDishesFor([ing.id]);
  return { ingredient: { ...updated, isLow: isLow(updated) }, ...dishes };
}

// Cost of one portion — used for food-cost % on the warehouse page.
export async function portionCosts() {
  const recipe = await prisma.recipeItem.findMany({ include: { ingredient: { select: { costPerUnit: true } } } });
  const cost = new Map();
  for (const r of recipe) cost.set(r.menuItemId, (cost.get(r.menuItemId) ?? 0) + r.amount * r.ingredient.costPerUnit);
  return cost;
}
