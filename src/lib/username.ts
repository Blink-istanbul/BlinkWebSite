/**
 * User names: small letters and digits, with dots, hyphens or underscores in between. Never an "@",
 * so a name can't be mistaken for an email address. The database checks the same rule (004_usernames.sql).
 */
export const USERNAME = /^[a-z0-9][a-z0-9._-]{1,38}[a-z0-9]$/;

/** What people type is read kindly: capitals, Turkish letters and spaces don't matter. "Ayşe Yılmaz" is ayse.yilmaz. */
export const tidyUsername = (typed: string) =>
  typed.trim().replace(/ı/g, "i").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, ".");
