import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../db/client.js';
import { authMiddleware, requireRole, attachUser } from '../middleware/auth.js';

export const userRoutes = Router();

userRoutes.use(authMiddleware);
userRoutes.use(attachUser);

// Get my profile (with skills)
userRoutes.get('/me', (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
  res.json(req.user);
});

// Update my profile
userRoutes.patch(
  '/me',
  [
    body('name').optional().trim(),
    body('phone').optional().trim(),
    body('bio').optional().trim(),
    body('avatarUrl').optional().isURL(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { name, phone, bio, avatarUrl } = req.body;
      const user = await prisma.user.update({
        where: { id: req.userId },
        data: { name, phone, bio, avatarUrl },
        select: { id: true, email: true, role: true, name: true, phone: true, avatarUrl: true, bio: true },
      });
      res.json(user);
    } catch (e) {
      next(e);
    }
  }
);

// Add/update my skills (entrepreneur)
userRoutes.put(
  '/me/skills',
  [body('skills').isArray(), body('skills.*.skillId').isString(), body('skills.*.level').optional().isString()],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { skills } = req.body;
      await prisma.$transaction([
        prisma.userSkill.deleteMany({ where: { userId: req.userId } }),
        ...skills.map((s) =>
          prisma.userSkill.create({
            data: { userId: req.userId, skillId: s.skillId, level: s.level },
          })
        ),
      ]);
      const updated = await prisma.userSkill.findMany({
        where: { userId: req.userId },
        include: { skill: true },
      });
      res.json(updated);
    } catch (e) {
      next(e);
    }
  }
);

// Admin: list users
userRoutes.get('/', requireRole('admin'), async (req, res, next) => {
  try {
    const role = req.query.role;
    const users = await prisma.user.findMany({
      where: role ? { role } : undefined,
      select: {
        id: true,
        email: true,
        role: true,
        name: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (e) {
    next(e);
  }
});
