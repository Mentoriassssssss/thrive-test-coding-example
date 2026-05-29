// Common validation constants used across the application

/**
 * Basic email validation regex
 * Ensures the format contains something@something.something
 */
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Basic phone validation regex
 * Allows digits, spaces, dashes, plus signs, and parentheses (7-20 chars)
 */
export const PHONE_REGEX = /^[\d\s\-\+\(\)]{7,20}$/;
