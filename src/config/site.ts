/**
 * ELVIK — official, verified contact details.
 * These addresses were supplied directly by the project owner.
 */
export const officialEmails = ['bulestrb@gmail.com', 'hamzaa99920@gmail.com'] as const;

/** Returns a safe `mailto:` href. Addresses come from the constant above only. */
export function mailto(email: string, subject?: string): string {
  return subject ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : `mailto:${email}`;
}
