import { MAX_NODE_NAME_LENGTH, MAX_DESCRIPTION_LENGTH } from '@/lib/constants';

/**
 * Sanitizes user input to prevent XSS attacks
 * Removes dangerous HTML/script tags and limits length
 */
export function sanitizeInput(input: string, maxLength?: number): string {
  if (!input) return '';

  // Remove any HTML tags and script content
  let sanitized = input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[<>]/g, '') // Remove any remaining angle brackets
    .trim();

  // Limit length if specified
  if (maxLength && sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength);
  }

  return sanitized;
}

/**
 * Sanitizes node name input
 */
export function sanitizeNodeName(name: string): string {
  return sanitizeInput(name, MAX_NODE_NAME_LENGTH);
}

/**
 * Sanitizes description input
 */
export function sanitizeDescription(description: string): string {
  return sanitizeInput(description, MAX_DESCRIPTION_LENGTH);
}

/**
 * Validates and sanitizes a complete node input
 */
export function sanitizeNodeInput<T extends Record<string, unknown>>(input: T): T {
  const sanitized = { ...input } as T & { name?: string; description?: string };

  if ('name' in sanitized && typeof sanitized.name === 'string') {
    sanitized.name = sanitizeNodeName(sanitized.name);
  }

  if ('description' in sanitized && typeof sanitized.description === 'string') {
    sanitized.description = sanitizeDescription(sanitized.description);
  }

  return sanitized as T;
}

/**
 * Checks if input contains potentially dangerous content
 */
export function containsDangerousContent(input: string): boolean {
  const dangerousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i, // onclick, onload, etc.
    /<iframe/i,
    /<object/i,
    /<embed/i,
    /eval\(/i,
    /expression\(/i,
  ];

  return dangerousPatterns.some(pattern => pattern.test(input));
}