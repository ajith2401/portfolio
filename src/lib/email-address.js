// One plain mailbox only: no lists, display names or comments, so a single request
// cannot address several people or feed the mail parser a crafted string.
const SINGLE_ADDRESS =
  /^[^\s@,;:<>()[\]\\"]+@[^\s@,;:<>()[\]\\".]+(\.[^\s@,;:<>()[\]\\".]+)+$/;

/** Returns the trimmed address, or null if the input is not a single valid email address. */
export function parseSingleEmail(input) {
  if (typeof input !== "string" || input.length > 320) return null;
  const email = input.trim();
  return email.length <= 254 && SINGLE_ADDRESS.test(email) ? email : null;
}
