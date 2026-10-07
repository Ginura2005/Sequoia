/**
 * Sanitizes user input string by stripping unsafe HTML tags and script injections.
 */
export function sanitizeInput(input: string): string {
  if (!input) return '';
  return input
    .replace(/<[^>]*>/g, '') // remove HTML tags
    .replace(/[<>"'&]/g, (char) => {
      switch (char) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '"': return '&quot;';
        case "'": return '&#x27;';
        case '&': return '&amp;';
        default: return char;
      }
    })
    .trim();
}

/**
 * Validates collegiate or general email address.
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Checks if email belongs to a recognized higher-education domain.
 */
export function isAcademicEmail(email: string): boolean {
  const lower = email.toLowerCase().trim();
  return (
    lower.endsWith('.ac.lk') ||
    lower.endsWith('.edu') ||
    lower.endsWith('.ac.uk') ||
    lower.includes('student') ||
    lower.includes('campus')
  );
}

/**
 * Generate cryptographically secure-looking pseudo-random verification tokens.
 */
export function generateSecurePasscode(districtPrefix: string = 'SEQ'): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let randomPart = '';
  for (let i = 0; i < 4; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${districtPrefix}-${randomPart}`;
}
