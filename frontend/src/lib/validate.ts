// Rules mirror app/schemas/*.py so users see the same errors the API would return.

export const LIMITS = {
  username: { min: 3, max: 50 },
  password: { min: 8, max: 128 },
  title: { min: 3, max: 100 },
  contentMin: 5,
} as const;

export function validateRegister(username: string, email: string, password: string): string | null {
  if (username.length < LIMITS.username.min || username.length > LIMITS.username.max) {
    return `Username must be ${LIMITS.username.min}–${LIMITS.username.max} characters.`;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid email address.";
  }
  if (password.length < LIMITS.password.min || password.length > LIMITS.password.max) {
    return `Password must be ${LIMITS.password.min}–${LIMITS.password.max} characters.`;
  }
  return null;
}

export function validateNote(title: string, content: string): string | null {
  if (title.trim().length < LIMITS.title.min || title.trim().length > LIMITS.title.max) {
    return `Title must be ${LIMITS.title.min}–${LIMITS.title.max} characters.`;
  }
  if (content.length > 0 && content.length < LIMITS.contentMin) {
    return `Content needs at least ${LIMITS.contentMin} characters, or leave it empty.`;
  }
  return null;
}
