/**
 * Simple co-founder matching: for each startup with needs and no full team,
 * find users who have those skills and create MatchSuggestions.
 * Run via: node src/jobs/matching.js (or from a cron).
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function runMatching() {
  const startups = await prisma.startup.findMany({
    where: { stage: { in: ['idea', 'validation'] }, status: { not: 'rejected' } },
    include: { needs: { include: { skill: true } }, owner: true },
  });

  for (const startup of startups) {
    if (startup.needs.length === 0) continue;

    const skillIds = startup.needs.map((n) => n.skillId);
    const usersWithSkills = await prisma.user.findMany({
      where: {
        role: 'entrepreneur',
        id: { not: startup.ownerId },
        userSkills: { some: { skillId: { in: skillIds } } },
      },
      include: { userSkills: { where: { skillId: { in: skillIds } }, include: { skill: true } } },
    });

    for (const user of usersWithSkills) {
      const matchCount = user.userSkills.length;
      const score = Math.min(1, 0.3 + matchCount * 0.2);
      await prisma.matchSuggestion.upsert({
        where: {
          userId_startupId: { userId: user.id, startupId: startup.id },
        },
        create: { userId: user.id, startupId: startup.id, score },
        update: { score },
      });
    }
  }

  console.log('Matching run complete for', startups.length, 'startups');
}

runMatching()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
