export const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_AVATAR_TYPES = new Set(["image/png", "image/jpeg"]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STRONG_PASSWORD_REGEX =
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

const EXISTING_ACCOUNT_EMAILS = new Set([
  "aanya@example.com",
  "creator@creators.app",
  "demo@creators.app",
]);

const WRONG_PASSWORDS = new Set(["wrong", "wrongpass", "123456", "password"]);
const INVALID_OTPS = new Set(["000000", "111111"]);
const TAKEN_USERNAMES = new Set(["aanya", "admin", "creators", "support"]);

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

export function isExistingAccountEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return (
    EXISTING_ACCOUNT_EMAILS.has(normalized) || normalized.startsWith("existing")
  );
}

export function isStrongPassword(password: string): boolean {
  return STRONG_PASSWORD_REGEX.test(password);
}

export function isIncorrectDemoPassword(password: string): boolean {
  return password.length < 6 || WRONG_PASSWORDS.has(password.toLowerCase());
}

/**
 * Extracts up to 10 national Indian mobile digits from any raw input or pasted value.
 * Strips a leading country code "91" when pasted as "+91..." or "91..." with >10 digits.
 */
export function extractIndianPhoneDigits(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (raw.trim().startsWith("+91")) {
    digits = digits.slice(2);
  } else if (digits.length > 10 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  return digits.slice(0, 10);
}

/**
 * Formats 0–10 digits into the Figma design format: "+91 98765 43210".
 */
export function formatIndianPhone(digits: string): string {
  const clean = digits.replace(/\D/g, "").slice(0, 10);
  if (clean.length === 0) return "";
  if (clean.length <= 5) return `+91 ${clean}`;
  return `+91 ${clean.slice(0, 5)} ${clean.slice(5)}`;
}

export function isValidIndianPhoneDigits(digits: string): boolean {
  return INDIAN_MOBILE_REGEX.test(digits);
}

export function isInvalidDemoOtp(code: string): boolean {
  return INVALID_OTPS.has(code);
}

export function sanitizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "");
}

export function isTakenUsername(username: string): boolean {
  return TAKEN_USERNAMES.has(sanitizeUsername(username));
}

export function getUsernameSuggestions(
  firstName: string,
  lastName: string,
  fallbackUsername: string
): string[] {
  const first = sanitizeUsername(firstName) || sanitizeUsername(fallbackUsername) || "creator";
  const last = sanitizeUsername(lastName);

  const candidates = [
    last ? `${first}.${last}` : `${first}.official`,
    last ? `${first}_${last.charAt(0)}` : `${first}_creator`,
    `its${first}`,
  ];

  return Array.from(new Set(candidates)).slice(0, 3);
}

export function validateAvatarFile(file: File): string | null {
  if (!ALLOWED_AVATAR_TYPES.has(file.type) || file.size > MAX_AVATAR_BYTES) {
    return "This file is too large. Please use a PNG or JPG under 5MB.";
  }
  return null;
}
