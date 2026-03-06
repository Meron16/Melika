import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import { prisma } from '../db/client.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

export const mentorRoutes = Router();

mentorRoutes.use(authMiddleware);
mentorRoutes.use(requireRole('mentor'));

// List startups under review (submitted, validation stage)
mentorRoutes.get('/startups', async (req, res, next) => {
  try {
    const startups = await prisma.startup.findMany({
      where: { status: 'submitted', stage: 'validation' },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        needs: { include: { skill: true } },
        mentorReviews: { select: { mentorId: true, status: true, score: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    res.json(startups);
  } catch (e) {
    next(e);
  }
});

// Submit review for a startup
mentorRoutes.post(
  '/startups/:id/review',
  [
    param('id').isString(),
    body('status').isIn(['approved', 'changes_requested']),
    body('feedbackText').optional().trim(),
    body('score').optional().isInt({ min: 1, max: 5 }),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { id: startupId } = req.params;
      const { status, feedbackText, score } = req.body;

      const startup = await prisma.startup.findUnique({ where: { id: startupId } });
      if (!startup) return res.status(404).json({ error: 'Startup not found' });
      if (startup.stage !== 'validation') return res.status(400).json({ error: 'Startup not in validation' });

      const review = await prisma.mentorReview.upsert({
        where: {
          startupId_mentorId: { startupId, mentorId: req.userId },
        },
        create: {
          startupId,
          mentorId: req.userId,
          status,
          feedbackText: feedbackText || null,
          score: score ?? null,
          submittedAt: new Date(),
        },
        update: {
          status,
          feedbackText: feedbackText ?? undefined,
          score: score ?? undefined,
          submittedAt: new Date(),
        },
      });

      // If at least one approval, move to investor_ready (simple rule)
      const reviews = await prisma.mentorReview.findMany({
        where: { startupId },
      });
      const hasApproval = reviews.some((r) => r.status === 'approved');
      if (hasApproval) {
        await prisma.startup.update({
          where: { id: startupId },
          data: { stage: 'investor_ready', status: 'validated' },
        });
      }

      res.json(review);
    } catch (e) {
      next(e);
    }
  }
);

// My review history
mentorRoutes.get('/reviews', async (req, res, next) => {
  try {
    const reviews = await prisma.mentorReview.findMany({
      where: { mentorId: req.userId },
      include: {
        startup: { select: { id: true, title: true, stage: true } },
      },
      orderBy: { submittedAt: 'desc' },
    });
    res.json(reviews);
  } catch (e) {
    next(e);
  }
});
