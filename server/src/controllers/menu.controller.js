import { prisma } from '../db.js';
import { STAFF_ROLES, config } from '../config.js';
import { notFound, conflict } from '../utils/httpError.js';
import { emitTo } from '../socket/emit.js';
import { logAudit } from '../services/auditService.js';
import { periodRange } from '../utils/time.js';

const slugify = (s) => s.toLowerCase()
  .replace(/[‘’ʻʼ`']/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '') || 'taom';

async function uniqueSlug(model, base, excludeId) {
  let slug = slugify(base);
  for (let i = 2; ; i++) {
    const found = await prisma[model].findUnique({ where: { slug } });
    if (!found || found.id === excludeId) return slug;
    slug = `${slugify(base)}-${i}`;
  }
}

const isStaff = (u) => u && STAFF_ROLES.includes(u.role);

export async function listCategories(req, res) {
  const cats = await prisma.category.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { items: isStaff(req.user) ? true : { where: { isAvailable: true } } } } },
  });
  res.json(cats.map(({ _count, ...c }) => ({ ...c, itemCount: _count.items })));
}

export async function listMenu(req, res) {
  const { category, search, popular } = req.validQuery;
  const where = {};
  if (category) where.category = { slug: category };
  if (popular) where.isPopular = true;
  // SQLite LIKE is case-insensitive already; Postgres needs mode: insensitive (not supported on SQLite).
  const ci = config.isPostgres ? { mode: 'insensitive' } : {};
  if (search) where.OR = [{ name: { contains: search, ...ci } }, { description: { contains: search, ...ci } }];
  const items = await prisma.menuItem.findMany({
    where,
    include: { category: { select: { id: true, name: true, slug: true } } },
    orderBy: [{ category: { sortOrder: 'asc' } }, { id: 'asc' }],
  });
  res.json(items);
}

export async function getMenuItem(req, res) {
  const item = await prisma.menuItem.findUnique({ where: { slug: req.params.slug }, include: { category: true } });
  if (!item) throw notFound('Taom topilmadi');
  // "Often ordered together": top co-ordered dishes from history.
  const together = await prisma.$queryRaw`
    SELECT oi2."menuItemId" AS id, SUM(oi2.quantity) AS qty
    FROM "OrderItem" oi1 JOIN "OrderItem" oi2 ON oi1."orderId" = oi2."orderId" AND oi2."menuItemId" <> oi1."menuItemId"
    WHERE oi1."menuItemId" = ${item.id}
    GROUP BY oi2."menuItemId" ORDER BY qty DESC LIMIT 6`;
  const ids = together.map((t) => Number(t.id));
  const suggestions = (await prisma.menuItem.findMany({ where: { id: { in: ids }, isAvailable: true } }))
    .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)).slice(0, 3);
  res.json({ ...item, suggestions });
}

export async function createMenuItem(req, res) {
  const data = { ...req.body };
  if (req.file) data.imageUrl = `/uploads/${req.file.filename}`;
  data.slug = await uniqueSlug('menuItem', data.name);
  const item = await prisma.menuItem.create({ data });
  await logAudit(req.user.id, 'MENU_CREATED', 'MenuItem', item.id, { name: item.name });
  emitTo('public', 'menu:updated', { menuItemId: item.id, isAvailable: item.isAvailable });
  res.status(201).json(item);
}

export async function updateMenuItem(req, res) {
  const id = Number(req.params.id);
  const data = { ...req.body };
  if (req.file) data.imageUrl = `/uploads/${req.file.filename}`;
  if (data.name) data.slug = await uniqueSlug('menuItem', data.name, id);
  const item = await prisma.menuItem.update({ where: { id }, data });
  await logAudit(req.user.id, 'MENU_UPDATED', 'MenuItem', id, { name: item.name });
  emitTo('public', 'menu:updated', { menuItemId: id, isAvailable: item.isAvailable });
  res.json(item);
}

export async function setAvailability(req, res) {
  const id = Number(req.params.id);
  const item = await prisma.menuItem.update({ where: { id }, data: { isAvailable: req.body.isAvailable } });
  await logAudit(req.user.id, 'MENU_AVAILABILITY', 'MenuItem', id, { name: item.name, isAvailable: item.isAvailable });
  emitTo('public', 'menu:updated', { menuItemId: id, isAvailable: item.isAvailable });
  res.json(item);
}

export async function deleteMenuItem(req, res) {
  const id = Number(req.params.id);
  const used = await prisma.orderItem.count({ where: { menuItemId: id } });
  if (used) throw conflict("Bu taom buyurtmalarda bor — o'rniga mavjud emas qiling");
  const item = await prisma.menuItem.delete({ where: { id } });
  await logAudit(req.user.id, 'MENU_DELETED', 'MenuItem', id, { name: item.name });
  emitTo('public', 'menu:updated', { menuItemId: id, isAvailable: false });
  res.json({ ok: true });
}

export async function createCategory(req, res) {
  const max = await prisma.category.aggregate({ _max: { sortOrder: true } });
  const cat = await prisma.category.create({
    data: { ...req.body, slug: await uniqueSlug('category', req.body.name), sortOrder: req.body.sortOrder ?? (max._max.sortOrder ?? 0) + 1 },
  });
  await logAudit(req.user.id, 'CATEGORY_CHANGED', 'Category', cat.id, { name: cat.name });
  res.status(201).json(cat);
}

export async function updateCategory(req, res) {
  const id = Number(req.params.id);
  const cat = await prisma.category.update({ where: { id }, data: req.body });
  await logAudit(req.user.id, 'CATEGORY_CHANGED', 'Category', id, { name: cat.name });
  res.json(cat);
}

export async function reorderCategories(req, res) {
  await prisma.$transaction(req.body.ids.map((id, i) => prisma.category.update({ where: { id }, data: { sortOrder: i + 1 } })));
  await logAudit(req.user.id, 'CATEGORY_CHANGED', 'Category', null, { reorder: req.body.ids });
  res.json({ ok: true });
}

export async function deleteCategory(req, res) {
  const id = Number(req.params.id);
  if (await prisma.menuItem.count({ where: { categoryId: id } })) throw conflict("Kategoriyada taomlar bor — avval ularni ko'chiring");
  await prisma.category.delete({ where: { id } });
  await logAudit(req.user.id, 'CATEGORY_CHANGED', 'Category', id, { deleted: true });
  res.json({ ok: true });
}

// Homepage numbers (public, no personal data).
export async function publicStats(_req, res) {
  const { from: start } = periodRange('today');
  const [dishes, todayOrders, rating] = await Promise.all([
    prisma.menuItem.count(),
    prisma.order.count({ where: { createdAt: { gte: start }, status: { not: 'CANCELLED' } } }),
    prisma.rating.aggregate({ _avg: { foodStars: true, serviceStars: true } }),
  ]);
  const avg = rating._avg.foodStars && rating._avg.serviceStars ? (rating._avg.foodStars + rating._avg.serviceStars) / 2 : 0;
  res.json({ dishes, todayOrders, avgRating: Math.round(avg * 10) / 10 });
}
