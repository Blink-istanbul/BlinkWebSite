import "server-only";
import type { Metadata } from "next";
import { say } from "@/lib/say";
import { getSession, type Panel, type Session } from "./auth";
import { whoChooses } from "./auth/login";

/** Titles in the browser tab of the client portal and the admin panel, in the language of the person reading them. */
const NAME: Record<Panel, readonly [en: string, tr: string]> = { client: ["BLINK Client Portal", "BLINK Müşteri Paneli"], admin: ["BLINK Admin", "BLINK Yönetim Paneli"] };
const mine = async (p: Panel) => say((await getSession(p).catch(() => null))?.locale ?? "en");

const area = (p: Panel) => async (): Promise<Metadata> => { const t = (await mine(p))(...NAME[p]); return { title: { default: t, template: `%s | ${t}` }, robots: { index: false, follow: false } }; };
export const portalTitle = area("client"), adminTitle = area("admin");
const page = (p: Panel) => (en: string, tr: string) => async (): Promise<Metadata> => ({ title: (await mine(p))(en, tr) });
export const portalTitled = page("client"), titled = page("admin");
/** In the admin panel, a page about one client or one project carries its name, so that several open tabs can be told apart. */
export const named = (read: (s: Session, id: string) => Promise<string | undefined>) => async ({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> => {
  const s = await getSession("admin").catch(() => null), title = s && (await read(s, (await params).id).catch(() => undefined)); return title ? { title } : {};
};
/** Before anybody is signed in, the address knows the language, and on the password screen the account does. */
const door = (p: Panel) => (en: string, tr: string) => async ({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> => {
  const q = await searchParams, l = q.lang ?? (typeof q.token === "string" ? (await whoChooses(p, q.token))?.locale : undefined), a = say(l === "tr" ? "tr" : "en");
  return { title: { absolute: `${a(en, tr)} | ${a(...NAME[p])}` } };
};
export const doorTitle = door("client"), adminDoorTitle = door("admin");
