/**
 * Shared, dependency-free text sanitizers. Used on the client for instant
 * feedback and again on the server before anything is stored or printed.
 *
 * React escapes all rendered text by default. These helpers add defence in
 * depth by removing control characters and angle brackets from plain-text
 * fields (names, titles, messages) so stored data can never carry markup.
 */

/** Collapse whitespace, strip control characters and remove angle brackets. */
export function sanitizePlainText(input: string): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Light CSS selector escaping for ids we generate ourselves. */
export function toDomId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "-");
}
