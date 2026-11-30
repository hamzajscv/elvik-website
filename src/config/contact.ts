/**
 * Contact-form integration point.
 * ---------------------------------------------------------------------------
 * The website is a static site: there is no backend, no database and no
 * email service wired up yet, so the form below never pretends to send
 * anything. While `endpoint` is `null` the UI clearly reports that the form
 * is not connected.
 *
 * To make it live, set `endpoint` to any URL that accepts:
 *
 *   POST <endpoint>
 *   Content-Type: application/json
 *   { name, email, subject, message, locale }
 *
 * Examples of free endpoints:
 *   - Formspree / Getform / Web3Forms  -> 'https://formspree.io/f/xxxxxxx'
 *   - A Cloudflare Pages Function      -> '/api/contact'  (see README)
 *   - Your own API                     -> 'https://api.example.com/messages'
 *
 * Nothing else in the codebase needs to change: the form component reads this
 * value at build time and switches between "send" and "not connected" modes.
 *
 * SECURITY: never commit API keys or secrets to this file. Any key that ships
 * in a static site is public. Use a server-side secret or a Pages Function
 * environment variable instead (Cloudflare Pages → Settings → Environment
 * variables), and keep this file limited to the public endpoint URL.
 */
export interface ContactConfig {
  /** `null` while no backend exists. */
  endpoint: string | null;
  method: 'POST';
  /** Maximum accepted message length (characters), enforced client-side. */
  maxMessageLength: number;
}

export const contactConfig: ContactConfig = {
  endpoint: null,
  method: 'POST',
  maxMessageLength: 4000,
};
