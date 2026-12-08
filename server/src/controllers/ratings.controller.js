import { prisma } from '../db.js';
import { badRequest, forbidden, notFound } from '../utils/httpError.js';
import { onRating } from '../services/pointsService.js';

export async function create(req, res) {
  const { orderId, foodStars, serviceStars, comment } = req.body;
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { rating: true } });
  if (!order) throw notFound('Buyurtma topilmadi');
  if (order.customerId !== req.user.id) throw forbidden();
  if (order.status !== 'PAID') throw badRequest("Faqat to'langan buyurtmani baholash mumkin");
  if (order.rating) throw badRequest('Siz bu buyurtmani allaqachon baholagansiz');
  const rating = await prisma.rating.create({ data: { orderId, customerId: req.user.id, foodStars, serviceStars, comment } });
  await onRating(order, rating);
  res.status(201).json(rating);
}

export async function publicList(_req, res) {
  const ratings = await prisma.rating.findMany({
    where: { comment: { not: null }, foodStars: { gte: 4 }, serviceStars: { gte: 4 } },
    include: { customer: { select: { fullName: true } } },
    orderBy: { createdAt: 'desc' },
    take: 12,
  });
  res.json(ratings.map((r) => ({
    id: r.id, foodStars: r.foodStars, serviceStars: r.serviceStars, comment: r.comment, createdAt: r.createdAt,
    name: r.customer ? r.customer.fullName.split(' ')[0] : 'Mehmon',
  })));
}
