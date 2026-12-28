export type Role = "super_admin" | "admin" | "editor" | "sales_manager" | "client";
/** The two panels behind a sign-in. Each has a session of its own, so the studio can keep its panel and a client’s open in one browser, side by side. */
export type Panel = "client" | "admin";
export const panelOf = (role: Role): Panel => (role === "client" ? "client" : "admin");
export type Session = { userId: string; email: string; fullName: string; role: Role; locale: "en" | "tr" };

/** Identity only. Roles and permissions always come from our own `profiles` table. */
export interface AuthAdapter {
  /** Opens a session for this panel. The one of the other panel stays as it is. */
  signIn(panel: Panel, email: string, password: string): Promise<{ ok: boolean }>;
  /** Is this the right password? Looking opens nothing and ends nothing. */
  check(email: string, password: string): Promise<{ ok: boolean }>;
  /** Ends the session in this browser only: several people may share an account. */
  signOut(panel: Panel): Promise<void>;
  currentUserId(panel: Panel): Promise<string | null>;
  requestReset(email: string, panel: Panel, locale: "en" | "tr"): Promise<void>;
  /** token is only used by the demo adapter; Supabase exchanges its own code in /api/auth/callback. */
  setPassword(panel: Panel, password: string, token?: string): Promise<{ ok: boolean }>;
  /** Whose password setPassword() would change right now. Looking doesn’t use the link up. */
  choosingUserId(panel: Panel, token?: string): Promise<string | null>;
  /** Creates the identity, lets the caller store the profile, then sends the invitation with the user name in it. */
  invite(email: string, panel: Panel, locale: "en" | "tr", username: string, onCreated: (id: string) => Promise<void>): Promise<string>;
  /** Creates the identity with a password the studio has chosen. Nobody gets a message: the studio passes it on itself. */
  create(email: string, password: string, username: string, onCreated: (id: string) => Promise<void>): Promise<string>;
  /** Gives somebody another password. Wherever they are signed in, they have to sign in again. Whoever calls this has checked the right to do so. */
  assignPassword(id: string, password: string): Promise<void>;
  /** Takes the identity away for good, after its profile is gone. */
  remove(id: string): Promise<void>;
}
/** Not everybody the studio opens an account for has given an address. The ending .invalid never belongs to anyone, so nothing can be sent there by mistake. */
export const noMail = (email: string) => email.endsWith(".invalid");
