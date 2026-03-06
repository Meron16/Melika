import express from 'express';
import cors from 'cors';
import { authRoutes } from './routes/auth.js';
import { userRoutes } from './routes/users.js';
import { startupRoutes } from './routes/startups.js';
import { skillRoutes } from './routes/skills.js';
import { teamRoutes } from './routes/teams.js';
import { mentorRoutes } from './routes/mentors.js';
import { investorRoutes } from './routes/investors.js';
import { marketplaceRoutes } from './routes/marketplace.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/startups', startupRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/mentors', mentorRoutes);
app.use('/api/investors', investorRoutes);
app.use('/api/marketplace', marketplaceRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Code H.E.R API running at http://localhost:${PORT}`);
});
