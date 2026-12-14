import { describe, expect, it } from "vitest";
import { canChangeLocation, currentStreak, finishNight, Store } from "./store";

class MemoryStorage implements Storage {
  private m = new Map<string, string>();
  get length() { return this.m.size; }
  clear() { this.m.clear(); }
  getItem(k: string) { return this.m.get(k) ?? null; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  removeItem(k: string) { this.m.delete(k); }
  setItem(k: string, v: string) { this.m.set(k, v); }
}

describe("store", () => {
  it("saves location and progress, keeping progress to its night and band", () => {
    const s = new Store(new MemoryStorage());
    expect(s.location()).toBeNull();
    s.setLocation({ lat: 36.75, lon: -119.77, source: "gps", place: "Los Angeles" });
    expect(s.location()?.place).toBe("Los Angeles");
    s.setProgress({ date: "2026-12-14", band: "35N", cards: [{ type: "Animal", name: "Taurus" }] });
    expect(s.progress("2026-12-14", "35N").cards).toHaveLength(1);
    expect(s.progress("2026-12-15", "35N").cards).toEqual([]);
    expect(s.progress("2026-12-14", "40N").cards).toEqual([]);
  });

  it("ignores unreadable saved values", () => {
    const m = new MemoryStorage();
    m.setItem("noctle.streak", "{not json");
    expect(new Store(m).streak()).toEqual({ last: null, count: 0 });
  });
});

describe("streak", () => {
  it("grows on consecutive nights and restarts after a missed one", () => {
    let s = finishNight({ last: null, count: 0 }, "2026-12-14");
    expect(s).toEqual({ last: "2026-12-14", count: 1 });
    s = finishNight(s, "2026-12-15");
    expect(s.count).toBe(2);
    expect(finishNight(s, "2026-12-15")).toBe(s);
    expect(finishNight(s, "2026-12-17").count).toBe(1);
    expect(finishNight({ last: "2026-12-31", count: 4 }, "2027-01-01").count).toBe(5);
  });

  it("shows the streak until a night is missed", () => {
    const s = { last: "2026-12-15", count: 3 };
    expect(currentStreak(s, "2026-12-15")).toBe(3);
    expect(currentStreak(s, "2026-12-16")).toBe(3);
    expect(currentStreak(s, "2026-12-17")).toBe(0);
  });
});

describe("changing location", () => {
  const loc = { lat: 36.75, lon: -119.77, source: "gps" as const, place: "Los Angeles", setFor: "2026-12-14" };
  const none = (date: string) => ({ date, band: "35N", cards: [] });
  it("waits for the next puzzle day after setting it", () => {
    expect(canChangeLocation(loc, none("2026-12-14"), "2026-12-14")).toBe(false);
    expect(canChangeLocation(loc, none("2026-12-15"), "2026-12-15")).toBe(true);
  });
  it("is locked once tonight's puzzle is started", () => {
    expect(canChangeLocation(loc, { date: "2026-12-15", band: "35N", cards: [{ type: "Animal" }] }, "2026-12-15")).toBe(false);
  });
});
