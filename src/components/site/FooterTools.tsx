"use client";
import { setCalm, useCalm } from "@/lib/motion";
import { Pause, Play } from "@/components/ui/icons";

export function FooterTools({ cookies, pause, play }: { cookies: string; pause: string; play: string }) {
  const calm = useCalm();
  return (
    <>
      <button type="button" className="ln ln-in" onClick={() => dispatchEvent(new Event("blink:consent"))}>{cookies}</button>
      <button type="button" aria-pressed={calm} className="inline-flex items-center gap-2" onClick={() => setCalm(!calm)}>{calm ? <Play size={11} /> : <Pause size={11} />}<span className="ln ln-in">{calm ? play : pause}</span></button>
    </>
  );
}
export const ConsentButton = ({ label, className }: { label: string; className?: string }) => <button type="button" className={className} onClick={() => dispatchEvent(new Event("blink:consent"))}>{label}</button>;
