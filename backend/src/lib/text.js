
export function collapseSpaces(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ');
}

export function normalizeEmail(email) {
  return collapseSpaces(email).toLowerCase();
}

export function normalizeSkillKey(name) {
  return collapseSpaces(name).toLowerCase();
}
