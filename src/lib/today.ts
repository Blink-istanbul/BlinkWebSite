/** Today where the studio is, whatever clock the server runs on. Days are "YYYY-MM-DD", so no time zone can shift them. */
export const todayIn = (zone = "Europe/Istanbul", now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
/** What a date field takes. Without an end the browser lets people type years with six digits, and without a beginning 0026 instead of 2026. */
export const DAYS = { min: "2000-01-01", max: "2100-12-31" };
export const isDay = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= DAYS.min && v <= DAYS.max;
