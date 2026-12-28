import { siteUrl } from "@/lib/routes";
import type { Panel } from "./types";

/** Only the server talks to Supabase, so scripts in the browser never need to read the session. */
export const sessionCookie = { path: "/", sameSite: "lax", httpOnly: true, secure: siteUrl.startsWith("https://") } as const;
/** What the session of each panel is called at Supabase. The library adds endings of its own, such as .0 and .1 for a long one. */
export const sessionName: Record<Panel, string> = { client: "sb-client", admin: "sb-studio" };
