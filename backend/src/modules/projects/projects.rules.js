// Pure business rules for projects (no database access, so they are easy to unit test).
// SRS: BR-03, BR-05.

export const PROJECT_STATUSES = ['PLANNED', 'ACTIVE', 'PAUSED', 'COMPLETED'];
export const MIN_TEAM_SIZE = 2; // BR-03
export const ROLE_TITLE_MAX = 40; // FR-PR-05

// BR-05: the only legal status changes. Completed is final.
export const ALLOWED_STATUS_CHANGES = Object.freeze({
  PLANNED: ['ACTIVE'],
  ACTIVE: ['PAUSED', 'COMPLETED'],
  PAUSED: ['ACTIVE'],
  COMPLETED: [],
});

export function canChangeStatus(from, to) {
  return (ALLOWED_STATUS_CHANGES[from] ?? []).includes(to);
}

// BR-05: only Planned and Active projects take join requests.
export function acceptsJoinRequests(status) {
  return status === 'PLANNED' || status === 'ACTIVE';
}

// FR-PR-10
export function openPlaces(maxTeamSize, teamSize) {
  return Math.max(0, maxTeamSize - teamSize);
}

// Accepts a real calendar date written YYYY-MM-DD and returns a UTC Date, otherwise null.
export function parseDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10) === value ? date : null;
}

export function formatDateOnly(date) {
  return date ? date.toISOString().slice(0, 10) : null;
}

// The target end date may not be before the start date. Missing dates are always fine.
export function isDateRangeValid(start, end) {
  if (!start || !end) return true;
  return end.getTime() >= start.getTime();
}