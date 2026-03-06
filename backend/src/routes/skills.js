import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../db/client.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

export const skillRoutes = Router();

// Public: list all skills
skillRoutes.get('/', async (req, res, next) => {
  try {
    const category = req.query.category;
    const skills = await prisma.skill.findMany({
      where: category ? { category } : undefined,
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    res.json(skills);
  } catch (e) {
    next(e);
  }
});

// Admin: create skill
skillRoutes.post(
  '/',
  authMiddleware,
  requireRole('admin'),
  [body('name').trim().notEmpty(), body('category').optional().trim()],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const skill = await prisma.skill.create({
        data: { name: req.body.name, category: req.body.category || null },
      });
      res.status(201).json(skill);
    } catch (e) {
      next(e);
    }
  }
);

// Add needs to a startup (owner only)
skillRoutes.post(
  '/startup-needs',
  authMiddleware,
  [body('startupId').isString(), body('skillIds').isArray(), body('skillIds.*').isString()],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const startup = await prisma.startup.findFirst({
        where: { id: req.body.startupId, ownerId: req.userId },
      });
      if (!startup) return res.status(404).json({ error: 'Startup not found' });

      const priority = 1;
      for (const skillId of req.body.skillIds) {
        await prisma.startupNeed.upsert({
          where: {
            startupId_skillId: { startupId: req.body.startupId, skillId },
          },
          create: { startupId: req.body.startupId, skillId, priority },
          update: {},
        });
      }
      const needs = await prisma.startupNeed.findMany({
        where: { startupId: req.body.startupId },
        include: { skill: true },
      });
      res.json(needs);
    } catch (e) {
      next(e);
    }
  }
);
