import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import { prisma } from '../db/client.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

export const investorRoutes = Router();

investorRoutes.use(authMiddleware);
investorRoutes.use(requireRole('investor'));

// List validated startups (investor_ready only)
investorRoutes.get('/startups', async (req, res, next) => {
  try {
    const category = req.query.category;
    const startups = await prisma.startup.findMany({
      where: { stage: 'investor_ready', status: 'validated', ...(category && { category }) },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        needs: { include: { skill: true } },
        team: { include: { members: { include: { user: { select: { id: true, name: true } } } } } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    res.json(startups);
  } catch (e) {
    next(e);
  }
});

// Get one startup
investorRoutes.get('/startups/:id', async (req, res, next) => {
  try {
    const startup = await prisma.startup.findFirst({
      where: { id: req.params.id, stage: 'investor_ready' },
      include: {
        owner: { select: { id: true, name: true, email: true, phone: true } },
        needs: { include: { skill: true } },
        team: { include: { members: { include: { user: { select: { id: true, name: true, email: true } } } } } },
        mentorReviews: { select: { status: true, score: true, feedbackText: true } },
      },
    });
    if (!startup) return res.status(404).json({ error: 'Startup not found' });
    res.json(startup);
  } catch (e) {
    next(e);
  }
});

// Mark interest / decline / notes
investorRoutes.post(
  '/startups/:id/application',
  [
    param('id').isString(),
    body('status').isIn(['viewed', 'interested', 'declined']),
    body('notes').optional().trim(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const startupId = req.params.id;
      const { status, notes } = req.body;

      const startup = await prisma.startup.findFirst({
        where: { id: startupId, stage: 'investor_ready' },
      });
      if (!startup) return res.status(404).json({ error: 'Startup not found' });

      const app = await prisma.investorApplication.upsert({
        where: {
          startupId_investorId: { startupId, investorId: req.userId },
        },
        create: { startupId, investorId: req.userId, status, notes },
        update: { status, notes },
      });
      res.json(app);
    } catch (e) {
      next(e);
    }
  }
);

// My applications (interested startups)
investorRoutes.get('/applications', async (req, res, next) => {
  try {
    const list = await prisma.investorApplication.findMany({
      where: { investorId: req.userId },
      include: {
        startup: {
          select: { id: true, title: true, category: true, stage: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
    res.json(list);
  } catch (e) {
    next(e);
  }
});

// Update investor profile
investorRoutes.put(
  '/profile',
  [
    body('focusSectors').optional().isArray(),
    body('ticketSizeMin').optional().isInt(),
    body('ticketSizeMax').optional().isInt(),
    body('geography').optional().trim(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const profile = await prisma.investorProfile.upsert({
        where: { userId: req.userId },
        create: {
          userId: req.userId,
          focusSectors: req.body.focusSectors ?? [],
          ticketSizeMin: req.body.ticketSizeMin ?? null,
          ticketSizeMax: req.body.ticketSizeMax ?? null,
          geography: req.body.geography ?? null,
        },
        update: {
          focusSectors: req.body.focusSectors ?? undefined,
          ticketSizeMin: req.body.ticketSizeMin ?? undefined,
          ticketSizeMax: req.body.ticketSizeMax ?? undefined,
          geography: req.body.geography ?? undefined,
        },
      });
      res.json(profile);
    } catch (e) {
      next(e);
    }
  }
);
