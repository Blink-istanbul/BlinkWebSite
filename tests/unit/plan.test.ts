import { describe, expect, it } from "vitest";
import { fMonth, fPercent, fSpan, lPhase, lStand, lState } from "@/lib/say";
import { hostOf, isLate, moveOn, noteText, PHASES, piecesOf, progress, shareOf, spanOf, spread, stageOf, standOf, STATES, stepLines, STEPS, taskText, timeline, underWay, upNext, type State, type Task } from "@/lib/tasks";
import { isDay } from "@/lib/today";

const today = "2026-12-28"; let n = 0;
const step = (x: Partial<Task> = {}): Task => ({ id: `s${++n}`, project_id: "p", phase: "in_production", status: "todo", title_en: "Step", title_tr: null, note_en: null, note_tr: null, owner: null, link: null, starts_on: null, due_on: null, total: null, ready: 0, ...x });
const steps = (...s: State[]) => s.map((status) => step({ status }));

describe("the words of a step", () => {
  it("fall back to the other language, and say which one it is", () => {
    expect(taskText({ title_en: "Brief", title_tr: "Brifing" }, "tr")).toEqual({ text: "Brifing", lang: "tr" }); expect(taskText({ title_en: "First cut", title_tr: null }, "tr")).toEqual({ text: "First cut", lang: "en" }); expect(taskText({ title_en: null, title_tr: "Kurgu" }, "en")).toEqual({ text: "Kurgu", lang: "tr" });
    expect(noteText({ note_en: null, note_tr: "İki versiyon" }, "en")).toEqual({ text: "İki versiyon", lang: "tr" }); expect(noteText({ note_en: null, note_tr: null }, "en")).toBeNull();
  });
  it("have a name in both languages for every stage and every state", () => {
    for (const l of ["en", "tr"] as const) { expect(new Set(PHASES.map((k) => lPhase(l, k))).size).toBe(4); expect(new Set(STATES.map((k) => lState(l, k))).size).toBe(4); }
    // The same state, read from both sides.
    expect([lState("tr", "waiting"), lState("tr", "waiting", true)]).toEqual(["Sizi bekliyor", "Müşteriyi bekliyor"]);
  });
  it("come from a pasted list without its bullets and its numbers, but keep a number that says something", () => {
    expect(stepLines("- Sound mix\r\n\n  ☐ Subtitles\n•Poster\n*\tMaster ")).toEqual(["Sound mix", "Subtitles", "Poster", "Master"]); expect(stepLines("1. Brief\n2. Konsept\n3) Çekim")).toEqual(["Brief", "Konsept", "Çekim"]);
    for (const kept of ["2. kurgu", "1. kurgu\n2. kurgu", "2. kurgu\n3. renk", "1. kurgu\nMüzik", "16:9 ve 9:16 masterlar", "3 boyutlu logo"]) expect(stepLines(kept)).toEqual(kept.split("\n"));
    expect(stepLines(" \n-\n")).toEqual([]); expect(stepLines("x".repeat(300))[0]).toHaveLength(200); expect(stepLines(Array.from({ length: 80 }, (_, i) => `Step ${i}`).join("\n"))).toHaveLength(60);
  });
  it("say where a link leads", () => { expect([hostOf("https://www.example.com/a?b=c"), hostOf("https://drive.google.com/x"), hostOf("no link")]).toEqual(["example.com", "drive.google.com", ""]); });
});

describe("how far a project is", () => {
  it("counts finished steps only, and is complete only when nothing is left", () => {
    expect(progress(steps("done", "doing", "done"))).toEqual({ done: 2, all: 3, share: 0.67 }); expect(progress([])).toEqual({ done: 0, all: 0, share: 0 });
    expect(progress([...Array(299).fill(step({ status: "done" })), step()]).share).toBe(0.99); expect(progress(steps("done")).share).toBe(1);
  });
  it("counts a step made of pieces by those that are ready, and by all of them once it is done", () => {
    const some = step({ status: "doing", total: 15, ready: 8 }); expect([some, { ...some, ready: 0 }, { ...some, status: "done" as const }, step()].map(piecesOf)).toEqual(["8/15", "0/15", "15/15", ""]);
    expect(progress([some, step({ status: "waiting", total: 15, ready: 8 })])).toEqual({ done: 0, all: 2, share: 0.53 }); expect(progress([some, step({ status: "done" }), step()]).share).toBe(0.51);
    expect(progress([{ ...some, ready: 15 }]).share, "everything is there, but nobody has ticked the step").toBe(0.99); expect(progress([{ ...some, status: "done" }]).share).toBe(1);
  });
  it("is the share of its steps for the client, of its stages while it has none, and complete once it is over", () => {
    expect(["approved", "in_production", "delivery", "completed", "archived"].map((s) => shareOf(s, progress([])))).toEqual([0, 0.25, 0.75, 1, 1]); expect(["in_production", "completed"].map((s) => shareOf(s, progress(steps("done", "todo"))))).toEqual([0.5, 1]);
  });
  it("stands where its steps stand: it waits for the client as soon as one of them does", () => {
    expect([standOf("in_production", steps("done", "waiting", "doing")), standOf("in_production", steps("done", "todo")), standOf("approved", steps("doing", "todo")), standOf("approved", steps("todo", "todo")), standOf("approved", []), standOf("pre_production", [])]).toEqual(["waiting", "doing", "doing", "todo", "todo", "doing"]);
    for (const over of ["completed", "archived"]) expect(standOf(over, steps("waiting", "todo")), "nothing is asked any more once it is over").toBe("done");
    // Said of a whole project, "to do" would sound as if somebody had forgotten it.
    expect((["en", "tr"] as const).map((l) => STATES.map((k) => lStand(l, k)))).toEqual([["Not started", "In progress", "Waiting for you", "Completed"], ["Başlamadı", "Devam ediyor", "Sizi bekliyor", "Tamamlandı"]]);
  });
  it("writes the share the way each language does", () => { expect([fPercent("tr", 0.67), fPercent("en", 0.67), fPercent("tr", 1), fPercent("en", 0)]).toEqual(["%67", "67%", "%100", "0%"]); });
  it("knows the stages behind it, and the one it is in", () => {
    expect(stageOf("approved")).toEqual({ past: 0, now: null }); expect(stageOf("post_production")).toEqual({ past: 2, now: "post_production" }); expect(stageOf("delivery")).toEqual({ past: 3, now: "delivery" }); expect(stageOf("archived")).toEqual({ past: 4, now: null });
  });
  it("names the next step only while nothing is under way", () => {
    const idle = steps("done", "todo", "todo"); expect(upNext(idle)).toBe(idle[1]); for (const s of ["doing", "waiting"] as const) { const list = steps("done", "todo", s); expect(upNext(list)).toBeUndefined(); expect(underWay(list)).toEqual([list[2]]); } expect(upNext(steps("done"))).toBeUndefined();
  });
  it("is late from the day after, and never once it is done", () => { expect([isLate(step({ due_on: "2026-12-27" }), today), isLate(step({ due_on: today }), today), isLate(step({ due_on: "2026-12-27", status: "done" }), today), isLate(step(), today)]).toEqual([true, false, false, false]); });
  it("belongs into the next stage with open steps, once its own has none left", () => {
    const cut = (status: State) => step({ phase: "post_production", status }), pre = step({ phase: "pre_production", status: "done" }), end = step({ phase: "delivery" });
    expect(moveOn("pre_production", [pre, cut("todo"), end])).toBe("post_production"); // a stage without steps is skipped
    expect(moveOn("post_production", [pre, cut("done"), end])).toBe("delivery"); expect(moveOn("post_production", [pre, cut("doing"), end])).toBeNull(); expect(moveOn("delivery", [pre, cut("todo"), step({ phase: "delivery", status: "done" })]), "an open step of an earlier stage").toBeNull();
    expect(moveOn("post_production", [pre, cut("done")])).toBe("completed"); expect(moveOn("approved", [pre, end]), "it hasn't begun").toBeNull(); expect(moveOn("completed", [pre])).toBeNull(); expect(moveOn("in_production", [])).toBeNull();
  });
});

describe("the usual steps", () => {
  it("go stage by stage, in both languages", () => { for (const s of STEPS) { expect(s.en).toBeTruthy(); expect(s.tr).toBeTruthy(); } const at = STEPS.map((s) => PHASES.indexOf(s.phase)); expect(at).toEqual([...at].sort()); expect(new Set(at).size).toBe(4); });
  it("are laid out between the start and the delivery, one after the other", () => {
    const days = spread("2026-12-01", "2027-01-04", STEPS.map((s) => s.share)); expect(days[0].starts_on).toBe("2026-12-01"); expect(days.at(-1)).toEqual({ starts_on: "2027-01-04", due_on: "2027-01-04" });
    days.forEach((d, i) => { expect(d.starts_on <= d.due_on).toBe(true); if (i) expect(d.starts_on > days[i - 1].starts_on && d.starts_on >= days[i - 1].due_on).toBe(true); });
  });
  it("fit into a single day, and into fewer days than there are steps", () => {
    for (const to of ["2026-12-01", "2026-12-04"]) for (const d of spread("2026-12-01", to, STEPS.map((s) => s.share))) expect(d.starts_on >= "2026-12-01" && d.starts_on <= d.due_on && d.due_on <= to, JSON.stringify(d)).toBe(true);
  });
});

describe("days and spans", () => {
  it("know a mistyped year", () => { expect(["2026-12-28", "2000-01-01", "2100-12-31"].every(isDay)).toBe(true); expect(["0026-12-28", "20226-12-28", "2101-01-01", "28.12.2026", ""].some(isDay)).toBe(false); });
  it.each([
    ["2026-12-19", "2026-12-28", "Dec 19–28", "19–28 Ara"], ["2026-11-30", "2026-12-11", "Nov 30 – Dec 11", "30 Kas – 11 Ara"], ["2026-12-21", "2027-01-08", "Dec 21 – Jan 8, 2027", "21 Ara – 8 Oca 2027"],
    ["2027-01-18", "2027-01-29", "Jan 18–29, 2027", "18–29 Oca 2027"], ["2027-01-21", "2027-02-03", "Jan 21 – Feb 3, 2027", "21 Oca – 3 Şub 2027"], ["2026-12-30", "2026-12-30", "Dec 30", "30 Ara"], [null, "2026-12-30", "Dec 30", "30 Ara"], ["2026-12-30", null, "Dec 30", "30 Ara"], [null, null, "", ""],
  ])("%s to %s", (a, b, en, tr) => expect([fSpan("en", a, b, today), fSpan("tr", a, b, today)]).toEqual([en, tr]));
});

describe("the timeline", () => {
  const p = { starts_on: "2026-12-01", due_on: "2027-01-09" }, name = (d: string) => fMonth("en", d); // 40 days
  it("needs a day, wherever it comes from", () => { expect(timeline([step(), step()], today, name)).toBeNull(); expect(timeline([], today, name)).toBeNull(); expect(timeline([step(), step({ due_on: today })], today, name)).toMatchObject({ from: today, to: today }); });
  it("shows a project as far as its steps reach, also where they lie outside its own days", () => { expect(spanOf([p, step({ starts_on: "2026-11-20" }), step({ due_on: "2027-02-01" }), step()])).toEqual({ starts_on: "2026-11-20", due_on: "2027-02-01" }); expect(spanOf([p])).toEqual({ starts_on: "2026-12-01", due_on: "2027-01-09" }); expect(spanOf([step(), step()])).toEqual({ starts_on: null, due_on: null }); });
  it("places a step from its first to its last day, and a single day as a point in the middle of it", () => {
    const t = timeline([p, step({ due_on: today })], today, name)!; expect([t.from, t.to]).toEqual(["2026-12-01", "2027-01-09"]);
    expect(t.bar(step({ starts_on: "2026-12-05", due_on: "2026-12-14" }))).toEqual({ left: 10, width: 25, point: false }); expect(t.bar(step({ due_on: "2026-12-05" }))).toEqual({ left: 11.25, width: 0, point: true }); expect(t.bar(step({ starts_on: "2026-12-05" }))).toMatchObject({ point: true }); expect(t.bar(step())).toBeNull(); expect(t.today).toBe(68.75);
  });
  it("grows with a step outside the planned days, and knows nothing of a today that lies elsewhere", () => { const t = timeline([p, step({ starts_on: "2026-11-20", due_on: "2027-02-01" })], "2027-03-01", name)!; expect([t.from, t.to, t.today]).toEqual(["2026-11-20", "2027-02-01", null]); });
  it("names the months and the Mondays, with the year where it changes", () => {
    const t = timeline([p, step({ due_on: today })], today, name)!; expect(t.months).toEqual([{ at: 0, label: "Dec" }, { at: 77.5, label: "Jan", year: "2027" }]); expect(t.weeks.map((w) => w.label)).toEqual(["7", "14", "21", "28", "4"]);
    expect(timeline([{ ...p, starts_on: "2026-11-28" }], today, name)!.months.map((m) => m.label), "no room for November").toEqual(["", "Dec", "Jan"]);
  });
  it("stays readable for a long project", () => { const t = timeline([{ starts_on: "2025-02-10", due_on: "2027-06-30" }], today, name)!; expect(t.months).toHaveLength(29); expect(t.months.filter((m) => m.label).map((m) => [m.label, m.year].filter(Boolean).join(" "))).toEqual(["Jul 2025", "Dec", "May 2026", "Oct", "Mar 2027"]); expect(t.weeks).toEqual([]); });
});
