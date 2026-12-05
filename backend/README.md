# Community Skills Management System — Backend

Starter backend structure for the 4-member student project, aligned with [Community_Skills_Management_SRS.md](docs/Community_Skills_Management_SRS.md) and [Community_Skills_Management_Backlog.md](docs/Community_Skills_Management_Backlog.md).

## Setup (from an empty start)

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Update `DATABASE_URL` in `.env` to point to your PostgreSQL database.

3. **Generate the Prisma client and run migrations:**
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

4. **Seed the initial administrator and starter skills:**
   ```bash
   npm run prisma:seed
   ```

5. **Start the server:**
   ```bash
   npm run dev
   ```
   Check `GET http://localhost:3000/health`.

## Module Ownership

| Member | Modules |
| :--- | :--- |
| **Member 1** | `src/modules/auth/`, `src/modules/audit/` |
| **Member 2** | `src/modules/members/`, `src/modules/skills/`, `src/modules/endorsements/` |
| **Member 3** | `src/modules/projects/`, `src/modules/teams/` |
| **Member 4** | `src/modules/join-requests/`, `src/modules/suggestions/`, `src/modules/reports/` |

## Shared Access and Audit Helpers

- Protect signed-in operations with `authenticate` from `src/middleware/authenticate.js`.
- Add system-role checks with `authorize('ADMIN')`; use `requireSelfOrAdmin()` for member-owned records and `authorizeProjectLead()` for project-owned records.
- Record important changes with `recordAudit(tx, { actor, action, targetType, targetId, targetLabel, projectId, note })` from `src/modules/audit/audit.service.js`. Pass the current transaction when the change and its audit entry must succeed together.
- Members are deactivated, not deleted, as required by SRS rule BR-13.
- Endpoint inputs, results, errors and examples are documented in `docs/openapi.yaml`.

Run the focused middleware checks with `npm test` from the `backend` directory.

Implemented module routes:
- Member profiles and member skill levels: `/api/members`
- Skill catalogue administration and search: `/api/skills`
- Skill endorsements: `/api/endorsements`
