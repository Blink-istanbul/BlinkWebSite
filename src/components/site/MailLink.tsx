"use client";
import type { ComponentProps } from "react";
import { track } from "@/lib/analytics";

type Props = Omit<ComponentProps<"a">, "href"> & { email: string; subject?: string; eventId?: string };

/** Opens the visitor's own mail app, addressed to the studio, with a ready subject line if there is one. A link with another label carries the address in its title. */
export function MailLink({ email, subject, eventId, onClick, children, ...rest }: Props) {
  return <a href={`mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`} title={children ? email : undefined} onClick={(e) => { onClick?.(e); track("email_clicked", eventId ? { id: eventId } : undefined); }} {...rest}>{children ?? email}</a>;
}
