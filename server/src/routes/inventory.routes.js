import { Router } from 'express';
import { ah, conflict, notFound } from '../utils/httpError.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { v } from '../validators/index.js';
import { prisma } from '../db.js';
import { emitTo } from '../socket/emit.js';
import { logAudit } from '../services/auditService.js';
import { isLow, manualMovement, portionCosts, refreshDishesFor } from '../services/inventoryService.js';

const r = Router();
const read = [requireAuth, requireRole('CHEF', 'MANAGER', 'DIRECTOR')];
const mgmt = [requireAuth, requireRole('MANAGER', 'DIRECTOR')];
const STAFF_ROOMS = ['role:MANAGER', 'role:DIRECTOR', 'role:CHEF'];

// Ingredients with low-stock flag, value and which dishes use them.
r.get('/', ...read, ah(async (_req, res) => {
  const list = await prisma.ingredient.findMany({
    orderBy: { name: 'asc' },
    include: { recipe: { select: { menuItem: { select: { id: true, name: true } } } } },
  });
  res.json(list.map(({ recipe, ...i }) => ({
    ...i, isLow: isLow(i), value: Math.round(i.stock * i.costPerUnit), usedIn: recipe.map((x) => x.menuItem),
  })));
}));

// Summary + dish food-cost for the warehouse header.
r.get('/summary', ...read, ah(async (_req, res) => {
  const [ings, dishes, costs, weekOut] = await Promise.all([
    prisma.ingredient.findMany(),
    prisma.menuItem.findMany({ select: { id: true, name: true, price: true, isAvailable: true, autoStopped: true } }),
    portionCosts(),
    prisma.stockMovement.findMany({
      where: { type: { in: ['OUT', 'WASTE'] }, createdAt: { gte: new Date(Date.now() - 7 * 86400000) } },
      include: { ingredient: { select: { costPerUnit: true } } },
    }),
  ]);
  const used = weekOut.reduce((s, m) => s + (m.type === 'OUT' ? -m.amount * m.ingredient.costPerUnit : 0), 0);
  const wasted = weekOut.reduce((s, m) => s + (m.type === 'WASTE' ? -m.amount * m.ingredient.costPerUnit : 0), 0);
  res.json({
    totalValue: Math.round(ings.reduce((s, i) => s + i.stock * i.costPerUnit, 0)),
    lowCount: ings.filter(isLow).length,
    outCount: ings.filter((i) => i.stock <= 0).length,
    autoStopped: dishes.filter((d) => d.autoStopped && !d.isAvailable).map((d) => d.name),
    weekUsedValue: Math.round(used),
    weekWasteValue: Math.round(wasted),
    foodCost: dishes
      .filter((d) => costs.has(d.id))
      .map((d) => ({ id: d.id, name: d.name, price: d.price, cost: Math.round(costs.get(d.id)), percent: Math.round((costs.get(d.id) / d.price) * 100) }))
      .sort((a, b) => b.percent - a.percent),
  });
}));

r.get('/:id/movements', ...read, ah(async (req, res) => {
  res.json(await prisma.stockMovement.findMany({
    where: { ingredientId: Number(req.params.id) }, orderBy: { createdAt: 'desc' }, take: 50,
    include: { user: { select: { fullName: true } } },
  }));
}));

r.post('/', ...mgmt, validate(v.ingredient), ah(async (req, res) => {
  if (await prisma.ingredient.findUnique({ where: { name: req.body.name } })) throw conflict('Bunday mahsulot bor');
  const i = await prisma.ingredient.create({ data: req.body });
  await logAudit(req.user.id, 'INGREDIENT_CHANGED', 'Ingredient', i.id, { name: i.name, created: true });
  emitTo(STAFF_ROOMS, 'inventory:updated', { ingredient: { ...i, isLow: isLow(i) } });
  res.status(201).json(i);
}));

// Name / unit / min level / price. Stock itself only changes through movements (audit trail).
r.patch('/:id', ...mgmt, validate(v.ingredient.omit({ stock: true }).partial()), ah(async (req, res) => {
  const i = await prisma.ingredient.update({ where: { id: Number(req.params.id) }, data: req.body });
  await logAudit(req.user.id, 'INGREDIENT_CHANGED', 'Ingredient', i.id, req.body);
  emitTo(STAFF_ROOMS, 'inventory:updated', { ingredient: { ...i, isLow: isLow(i) } });
  res.json(i);
}));

r.post('/:id/movement', ...mgmt, validate(v.stockMove), ah(async (req, res) => {
  res.json(await manualMovement(Number(req.params.id), req.user, req.body));
}));

r.get('/recipes/:menuItemId', ...read, ah(async (req, res) => {
  res.json(await prisma.recipeItem.findMany({
    where: { menuItemId: Number(req.params.menuItemId) }, include: { ingredient: true }, orderBy: { id: 'asc' },
  }));
}));

r.put('/recipes/:menuItemId', ...mgmt, validate(v.recipe), ah(async (req, res) => {
  const menuItemId = Number(req.params.menuItemId);
  const dish = await prisma.menuItem.findUnique({ where: { id: menuItemId } });
  if (!dish) throw notFound('Taom topilmadi');
  await prisma.$transaction([
    prisma.recipeItem.deleteMany({ where: { menuItemId } }),
    prisma.recipeItem.createMany({ data: req.body.items.map((x) => ({ ...x, menuItemId })) }),
  ]);
  await logAudit(req.user.id, 'RECIPE_CHANGED', 'MenuItem', menuItemId, { name: dish.name, items: req.body.items.length });
  await refreshDishesFor(req.body.items.map((x) => x.ingredientId));
  res.json(await prisma.recipeItem.findMany({ where: { menuItemId }, include: { ingredient: true } }));
}));

export default r;
