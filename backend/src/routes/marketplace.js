import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../db/client.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

// Startups needing skills (for entrepreneurs to find and apply)
export const marketplaceRoutes = Router();

// Public: list startups that need skills (validated or in validation, with needs)
marketplaceRoutes.get('/startups', async (req, res, next) => {
  try {
    const skillId = req.query.skillId;
    const startups = await prisma.startup.findMany({
      where: {
        stage: { in: ['validation', 'investor_ready'] },
        status: { in: ['submitted', 'validated'] },
        ...(skillId && { needs: { some: { skillId } } }),
      },
      include: {
        owner: { select: { id: true, name: true } },
        needs: { include: { skill: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    res.json(startups);
  } catch (e) {
    next(e);
  }
});

marketplaceRoutes.use(authMiddleware);
marketplaceRoutes.use(requireRole('entrepreneur'));

// Apply to join a startup (join request)
marketplaceRoutes.post(
  '/join-request',
  [body('startupId').isString(), body('message').optional().trim()],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { startupId, message } = req.body;
      const startup = await prisma.startup.findUnique({ where: { id: startupId } });
      if (!startup) return res.status(404).json({ error: 'Startup not found' });

      const existing = await prisma.joinRequest.findUnique({
        where: { startupId_userId: { startupId, userId: req.userId } },
      });
      if (existing) return res.status(400).json({ error: 'Already applied' });

      const joinRequest = await prisma.joinRequest.create({
        data: { startupId, userId: req.userId, message: message || null },
      });
      res.status(201).json(joinRequest);
    } catch (e) {
      next(e);
    }
  }
);

// My join requests
marketplaceRoutes.get('/my-requests', async (req, res, next) => {
  try {
    const requests = await prisma.joinRequest.findMany({
      where: { userId: req.userId },
      include: {
        startup: { select: { id: true, title: true, stage: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(requests);
  } catch (e) {
    next(e);
  }
});
