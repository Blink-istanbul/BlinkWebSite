"use client";
import { useEffect } from "react";
import { track, type EventName } from "@/lib/analytics";
export function TrackView({ event, id }: { event: EventName; id: string }) { useEffect(() => { track(event, { id }); }, [event, id]); return null; }
