import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import { prisma } from '../db/client.js';
import { authMiddleware, requireRole, attachUser } from '../middleware/auth.js';

export const startupRoutes = Router();

// Public: list validated startups (for investors: investor_ready only is enforced in investor route)
startupRoutes.get('/', async (req, res, next) => {
  try {
    const stage = req.query.stage;
    const status = req.query.status;
    const category = req.query.category;
    const startups = await prisma.startup.findMany({
      where: {
        ...(stage && { stage }),
        ...(status && { status }),
        ...(category && { category }),
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        needs: { include: { skill: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    res.json(startups);
  } catch (e) {
    next(e);
  }
});

startupRoutes.get('/:id', async (req, res, next) => {
  try {
    const startup = await prisma.startup.findUnique({
      where: { id: req.params.id },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        needs: { include: { skill: true } },
        team: { include: { members: { include: { user: { select: { id: true, name: true, email: true } } } } } },
      },
    });
    if (!startup) return res.status(404).json({ error: 'Startup not found' });
    res.json(startup);
  } catch (e) {
    next(e);
  }
});

// Protected: create / update / submit (entrepreneur)
startupRoutes.use(authMiddleware);
startupRoutes.use(attachUser);

startupRoutes.post(
  '/',
  requireRole('entrepreneur'),
  [
    body('title').trim().notEmpty(),
    body('description').trim().notEmpty(),
    body('category').optional().trim(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { title, description, category } = req.body;
      const startup = await prisma.startup.create({
        data: {
          ownerId: req.userId,
          title,
          description,
          category: category || null,
          status: 'draft',
          stage: 'idea',
        },
        include: { owner: { select: { id: true, name: true } } },
      });
      res.status(201).json(startup);
    } catch (e) {
      next(e);
    }
  }
);

startupRoutes.patch(
  '/:id',
  [
    param('id').isString(),
    body('title').optional().trim(),
    body('description').optional().trim(),
    body('category').optional().trim(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const startup = await prisma.startup.findFirst({
        where: { id: req.params.id, ownerId: req.userId },
      });
      if (!startup) return res.status(404).json({ error: 'Startup not found' });
      if (startup.status !== 'draft') return res.status(400).json({ error: 'Only draft can be edited' });

      const { title, description, category } = req.body;
      const updated = await prisma.startup.update({
        where: { id: req.params.id },
        data: { title, description, category },
        include: { owner: { select: { id: true, name: true } }, needs: { include: { skill: true } } },
      });
      res.json(updated);
    } catch (e) {
      next(e);
    }
  }
);

// Submit for validation (runs simple feasibility and sets status)
startupRoutes.post('/:id/submit', async (req, res, next) => {
  try {
    const startup = await prisma.startup.findFirst({
      where: { id: req.params.id, ownerId: req.userId },
    });
    if (!startup) return res.status(404).json({ error: 'Startup not found' });
    if (startup.status !== 'draft') return res.status(400).json({ error: 'Already submitted' });

    const feasibilityScore = computeFeasibility(startup);
    const updated = await prisma.startup.update({
      where: { id: req.params.id },
      data: {
        status: 'submitted',
        stage: 'validation',
        feasibilityScore,
      },
      include: { owner: { select: { id: true, name: true } }, needs: { include: { skill: true } } },
    });
    res.json(updated);
  } catch (e) {
    next(e);
  }
});

// My startups (owner)
startupRoutes.get('/me/list', requireRole('entrepreneur'), async (req, res, next) => {
  try {
    const list = await prisma.startup.findMany({
      where: { ownerId: req.userId },
      include: { needs: { include: { skill: true } } },
      orderBy: { updatedAt: 'desc' },
    });
    res.json(list);
  } catch (e) {
    next(e);
  }
});

function computeFeasibility(startup) {
  let score = 0.5;
  if (startup.title?.length >= 5) score += 0.1;
  if (startup.description?.length >= 100) score += 0.2;
  if (startup.category) score += 0.1;
  return Math.min(1, Math.round(score * 100) / 100);
}
