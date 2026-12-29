"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { keep } from "./Fold";

/** From the first page to one project: the list opens with it unrolled, and in view. */
export const JobLink = ({ id, className, children }: { id: string; className?: string; children: ReactNode }) => <Link href={`/client/projects#p-${id}`} onClick={() => keep({ [`project/${id}`]: true, "view/projects": "list" })} className={className}>{children}</Link>;
