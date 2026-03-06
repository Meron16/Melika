import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import { prisma } from '../db/client.js';
import { authMiddleware, requireRole, attachUser } from '../middleware/auth.js';

export const teamRoutes = Router();

teamRoutes.use(authMiddleware);
teamRoutes.use(attachUser);

// My teams
teamRoutes.get('/me', async (req, res, next) => {
  try {
    const memberships = await prisma.teamMember.findMany({
      where: { userId: req.userId },
      include: {
        team: {
          include: {
            startup: { select: { id: true, title: true, stage: true, status: true } },
            members: { include: { user: { select: { id: true, name: true, email: true } } } },
          },
        },
      },
    });
    res.json(memberships.map((m) => m.team));
  } catch (e) {
    next(e);
  }
});

// Accept match and join team (or create team for startup owner)
teamRoutes.post(
  '/join',
  [body('startupId').isString(), body('role').optional().isIn(['co_founder', 'contributor'])],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { startupId, role = 'contributor' } = req.body;
      const startup = await prisma.startup.findUnique({ where: { id: startupId }, include: { team: true } });
      if (!startup) return res.status(404).json({ error: 'Startup not found' });

      let team = startup.team;
      if (!team) {
        team = await prisma.team.create({
          data: { startupId, name: `${startup.title} Team`, status: 'forming' },
        });
      }

      const existing = await prisma.teamMember.findUnique({
        where: { teamId_userId: { teamId: team.id, userId: req.userId } },
      });
      if (existing) return res.status(400).json({ error: 'Already in this team' });

      await prisma.teamMember.create({
        data: { teamId: team.id, userId: req.userId, role },
      });
      await prisma.matchSuggestion.updateMany({
        where: { userId: req.userId, startupId },
        data: { accepted: true },
      });

      const updated = await prisma.team.findUnique({
        where: { id: team.id },
        include: {
          startup: { select: { id: true, title: true } },
          members: { include: { user: { select: { id: true, name: true, email: true } } } },
        },
      });
      res.status(201).json(updated);
    } catch (e) {
      next(e);
    }
  }
);

// Get match suggestions for current user (entrepreneur)
teamRoutes.get('/matches', requireRole('entrepreneur'), async (req, res, next) => {
  try {
    const suggestions = await prisma.matchSuggestion.findMany({
      where: { userId: req.userId },
      include: {
        startup: {
          select: { id: true, title: true, description: true, category: true, needs: { include: { skill: true } } },
        },
      },
      orderBy: { score: 'desc' },
    });
    res.json(suggestions);
  } catch (e) {
    next(e);
  }
});
