// Input validation and sanitization utilities

/**
 * Sanitize user input to prevent XSS attacks
 */
export function sanitizeInput(input: string): string {
    if (!input) return '';

    // Remove potential XSS vectors
    return input
        .replace(/[<>]/g, '') // Remove angle brackets
        .replace(/javascript:/gi, '') // Remove javascript: protocol
        .replace(/on\w+\s*=/gi, '') // Remove inline event handlers
        .trim();
}

/**
 * Validate video title
 */
export function validateTitle(title: string): { valid: boolean; error?: string } {
    const sanitized = sanitizeInput(title);

    if (!sanitized || sanitized.length === 0) {
        return { valid: false, error: 'Title is required' };
    }

    if (sanitized.length > 100) {
        return { valid: false, error: 'Title must be 100 characters or less' };
    }

    return { valid: true };
}

/**
 * Validate description
 */
export function validateDescription(description: string): { valid: boolean; error?: string } {
    const sanitized = sanitizeInput(description);

    if (sanitized.length > 500) {
        return { valid: false, error: 'Description must be 500 characters or less' };
    }

    return { valid: true };
}

/**
 * Validate URL
 */
export function validateUrl(url: string): { valid: boolean; error?: string } {
    if (!url) return { valid: true }; // Optional field

    try {
        new URL(url);
        return { valid: true };
    } catch {
        return { valid: false, error: 'Invalid URL format' };
    }
}

/**
 * Validate date string
 */
export function validateDate(dateStr: string): { valid: boolean; error?: string } {
    if (!dateStr) return { valid: true }; // Optional field

    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
        return { valid: false, error: 'Invalid date format' };
    }

    return { valid: true };
}

/**
 * Rate limiting helper (simple in-memory implementation)
 * For production, use Redis or similar
 */
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(
    identifier: string,
    maxRequests: number = 10,
    windowMs: number = 60000 // 1 minute
): { allowed: boolean; retryAfter?: number } {
    const now = Date.now();
    const record = rateLimitMap.get(identifier);

    if (!record || now > record.resetTime) {
        rateLimitMap.set(identifier, { count: 1, resetTime: now + windowMs });
        return { allowed: true };
    }

    if (record.count >= maxRequests) {
        return {
            allowed: false,
            retryAfter: Math.ceil((record.resetTime - now) / 1000)
        };
    }

    record.count++;
    return { allowed: true };
}
