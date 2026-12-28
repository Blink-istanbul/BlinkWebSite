"use client";
import Link from "next/link";
import type { ComponentProps } from "react";
import { useNav } from "@/components/motion/MotionRoot";
import { track, type EventName } from "@/lib/analytics";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string; label?: string; event?: EventName; eventId?: string };

/** An ordinary link that blinks on the way. Works without JavaScript, with modifier keys and in new tabs. */
export function TLink({ href, label, event, eventId, onClick, ...rest }: Props) {
  const { go } = useNav();
  return <Link href={href} onClick={(e) => { onClick?.(e); if (event) track(event, eventId ? { id: eventId } : undefined); }} onNavigate={(e) => { e.preventDefault(); go(href, label); }} {...rest} />;
}
