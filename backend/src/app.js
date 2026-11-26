import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Mount module routers here as each module is implemented:
// app.use('/api/auth', authRoutes);
// app.use('/api/audit', auditRoutes);
// app.use('/api/members', membersRoutes);
// app.use('/api/skills', skillsRoutes);
// app.use('/api/endorsements', endorsementsRoutes);
// app.use('/api/projects', projectsRoutes);
// app.use('/api/teams', teamsRoutes);
// app.use('/api/join-requests', joinRequestsRoutes);
// app.use('/api/suggestions', suggestionsRoutes);
// app.use('/api/reports', reportsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
