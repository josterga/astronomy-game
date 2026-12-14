import { describe, expect, it } from "vitest";
import { Clock, formatTime } from "./clock";

describe("clock", () => {
  it("counts only while running, from a saved start", () => {
    let t = 1000;
    const c = new Clock(5000, () => t);
    expect(c.running).toBe(false);
    t = 2000;
    expect(c.elapsed()).toBe(5000);
    c.run();
    t = 4000;
    expect(c.elapsed()).toBe(7000);
    c.run(); // already running: no restart
    c.pause();
    t = 9000;
    expect(c.elapsed()).toBe(7000);
    c.pause();
    c.run();
    t = 9500;
    expect(c.elapsed()).toBe(7500);
  });

  it("formats durations", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(102_400)).toBe("1:42");
    expect(formatTime(725_000)).toBe("12:05");
    expect(formatTime(3_729_000)).toBe("1:02:09");
    expect(formatTime(-5)).toBe("0:00");
  });
});
