import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
import auditRoutes from './modules/audit/audit.routes.js';
import membersRoutes from './modules/members/members.routes.js';
import skillsRoutes from './modules/skills/skills.routes.js';
import endorsementsRoutes from './modules/endorsements/endorsements.routes.js';
import projectsRoutes from './modules/projects/projects.routes.js';
import teamsRoutes from './modules/teams/teams.routes.js';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/members', membersRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/endorsements', endorsementsRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/teams', teamsRoutes);
// app.use('/api/join-requests', joinRequestsRoutes);
// app.use('/api/suggestions', suggestionsRoutes);
// app.use('/api/reports', reportsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;