/**
 * XSS protection middleware — sanitizes request body, query params,
 * and URL params by encoding HTML special characters.
 *
 * Uses a simple HTML entity encoding approach without external dependencies.
 * Recursively processes all string values in objects/arrays.
 *
 * Fields named 'content', 'description', 'html' are skipped
 * (rich text fields that legitimately need HTML).
 */

import type { NextFunction, Request, Response } from 'express';

/** Fields that should be skipped (rich text fields) */
const SKIP_FIELDS = new Set(['body_html', 'content', 'description', 'html']);

/** HTML entity map for dangerous characters */
const HTML_ENTITY_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
};

/** Regex matching all characters that need encoding */
const HTML_ENTITY_REGEX = /[&<>"']/g;

/**
 * Encode HTML special characters in a string.
 */
function escapeHtml(str: string): string {
  return str.replaceAll(
    HTML_ENTITY_REGEX,
    (char) => HTML_ENTITY_MAP[char] || char,
  );
}

/**
 * Check if a string looks like it needs XSS sanitization.
 * Only process strings that contain HTML-like patterns.
 */
function needsSanitization(str: string): boolean {
  return /[<>"']/.test(str) || /&[a-zA-Z0-9]+;/.test(str);
}

/**
 * Recursively sanitize all string values in an object.
 * Skips fields in the SKIP_FIELDS set.
 */
function sanitizeObject(obj: any, parentKey?: string): any {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (typeof obj === 'string') {
    // Skip if parent key is in the skip list
    if (parentKey && SKIP_FIELDS.has(parentKey)) {
      return obj;
    }
    // Only encode if the string contains potentially dangerous characters
    return needsSanitization(obj) ? escapeHtml(obj) : obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeObject(item, parentKey));
  }

  if (typeof obj === 'object') {
    const sanitized: Record<string, any> = {};
    for (const [key, value] of Object.entries(obj)) {
      sanitized[key] = sanitizeObject(value, key);
    }
    return sanitized;
  }

  // Numbers, booleans, etc. — pass through
  return obj;
}

/**
 * XSS protection middleware for Express.
 *
 * Sanitizes:
 * - req.body (POST/PUT/PATCH request bodies)
 * - req.query (query string parameters)
 * - req.params (URL route parameters)
 */
export function xssMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  try {
    // Sanitize request body
    if (req.body && typeof req.body === 'object') {
      req.body = sanitizeObject(req.body);
    }

    // Sanitize query parameters
    if (req.query && typeof req.query === 'object') {
      req.query = sanitizeObject(req.query) as any;
    }

    // Sanitize URL parameters
    if (req.params && typeof req.params === 'object') {
      req.params = sanitizeObject(req.params) as any;
    }

    next();
  } catch {
    // If sanitization fails, don't block the request
    next();
  }
}
