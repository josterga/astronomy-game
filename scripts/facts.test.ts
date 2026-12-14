import { describe, expect, it } from "vitest";
import { checkFacts, colorWords, fkGrade, lineProblems, sentences, syllables } from "./facts";

const pool = new Set(["Tau"]);
const bv = new Map([
  ["Rigel", -0.03],
  ["Betelgeuse", 1.5],
  ["Aldebaran", 1.538],
  ["Procyon", 0.432],
]);

const line = (text: string, extra = "") =>
  `    - text: "${text}"\n      source: "Ridpath, Star Tales"\n      status: verified\n      checked: 2026-12-14\n${extra}`;
const entry = (id: string, story = "In Greek myth, a bull.", spot = "A V of stars.") =>
  `${id}:\n  story:\n${line(story)}  spot:\n${line(spot)}`;

describe("colorWords", () => {
  it("follows the style guide's bands", () => {
    expect(colorWords(-0.03)).toEqual(["blue-white"]);
    expect(colorWords(0.009)).toEqual(["white"]);
    expect(colorWords(0.432)).toEqual(["yellow-white"]);
    expect(colorWords(0.795)).toEqual(["yellow"]);
    expect(colorWords(0.991)).toEqual(["orange"]);
    expect(colorWords(1.5)).toEqual(["orange", "red"]);
  });
});

describe("reading level", () => {
  it("counts syllables by vowel groups", () => {
    expect(syllables("bear")).toBe(1);
    expect(syllables("make")).toBe(1);
    expect(syllables("table")).toBe(2);
    expect(syllables("placed")).toBe(1);
    expect(syllables("beautiful")).toBe(3);
    expect(syllables("7")).toBe(1);
  });

  it("counts sentences", () => {
    expect(sentences("One. Two.")).toBe(2);
    expect(sentences("A V of stars, the Hyades.")).toBe(1);
  });

  it("scores short plain lines low and long dense ones high", () => {
    expect(fkGrade("A V of stars makes the bull's face.")).toBeLessThan(3);
    expect(
      fkGrade("Astronomical mythographers such as Aratus, Eratosthenes, and Hyginus were agreed that a scorpion was involved."),
    ).toBeGreaterThan(12);
  });
});

describe("lineProblems", () => {
  it("passes a line that follows the guide", () => {
    expect(lineProblems("Red Betelgeuse and blue-white Rigel mark the hunter.", bv)).toEqual([]);
  });

  it("flags length, sentences, dashes, and semicolons", () => {
    expect(lineProblems("x ".repeat(70), bv)).toContainEqual(expect.stringMatching(/characters/));
    expect(lineProblems("One. Two. Three.", bv)).toContainEqual(expect.stringMatching(/3 sentences/));
    expect(lineProblems("A bull — white.", bv)).toContain("em dash or semicolon");
    expect(lineProblems("A bull; white.", bv)).toContain("em dash or semicolon");
  });

  it("flags a color word that doesn't match the star's color index", () => {
    expect(lineProblems("The bull's eye is orange Aldebaran.", bv)).toEqual([]);
    expect(lineProblems("Blue-white Rigel marks a foot.", bv)).toEqual([]);
    expect(lineProblems("White Rigel marks a foot.", bv)).toEqual(['"White Rigel": color index -0.03 reads as blue-white']);
    expect(lineProblems("The dog's eye is red Procyon.", bv)).toEqual([
      '"red Procyon": color index 0.432 reads as yellow-white',
    ]);
  });
});

describe("checkFacts", () => {
  it("returns the text by constellation and slot", () => {
    expect(checkFacts(entry("Tau"), pool, bv)).toEqual({
      Tau: { story: ["In Greek myth, a bull."], spot: ["A V of stars."] },
    });
  });

  it("refuses a pool constellation with no entry", () => {
    expect(() => checkFacts("", pool, bv)).toThrow("Tau: pool constellation has no facts");
  });

  it("refuses constellations outside the pool and unknown slots", () => {
    expect(() => checkFacts(`${entry("Tau")}\n${entry("Lyr")}`, pool, bv)).toThrow("Lyr: not a pool constellation");
    expect(() => checkFacts(`${entry("Tau")}  more:\n${line("Extra.")}`, pool, bv)).toThrow('unknown slot "more"');
  });

  it("refuses a constellation missing a required slot", () => {
    expect(() => checkFacts(`Tau:\n  story:\n${line("In Greek myth, a bull.")}`, pool, bv)).toThrow("Tau: no spot line");
  });

  it("refuses unsourced, unverified, and undated lines", () => {
    const yaml = (field: string, value: string) => entry("Tau").replace(new RegExp(`${field}: .*`), `${field}: ${value}`);
    expect(() => checkFacts(yaml("source", '""'), pool, bv)).toThrow("Tau.story[0]: no source");
    expect(() => checkFacts(yaml("status", "draft"), pool, bv)).toThrow('status "draft"');
    expect(() => checkFacts(yaml("checked", '""'), pool, bv)).toThrow("no checked date");
  });

  it("lists every problem at once", () => {
    try {
      checkFacts(entry("Lyr", "One. Two. Three.", "x ".repeat(70)), pool, bv);
      expect.unreachable();
    } catch (e) {
      const msg = (e as Error).message;
      expect(msg).toContain("Lyr: not a pool constellation");
      expect(msg).toContain("Lyr.story[0]: 3 sentences");
      expect(msg).toContain("Lyr.spot[0]: 140 characters");
    }
  });
});
