import { describe, expect, it } from "vitest";

import { mp4, type Sample } from "../film/mp4";

const about = Uint8Array.from([1, 100, 0, 40, 255]);
/** Pictures of a few bytes each, every one filled with its own number, so that it is known again wherever it lies. */
const samples = (order: readonly number[], keys = 60): Sample[] =>
  order.map((n, i) => ({ data: new Uint8Array(3 + (n % 5)).fill(n % 251), key: i % keys === 0, at: Math.round((n * 1e6) / 30), lasts: Math.round(1e6 / 30) }));
const inTurn = (n: number) => Array.from({ length: n }, (_, i) => i);

type Box = { name: string; from: number; to: number; inside: Box[] };
const HOLDS = ["moov", "trak", "mdia", "minf", "stbl", "edts", "dinf"];

function file(parts: readonly Uint8Array[]) {
  const all = Uint8Array.from(parts.flatMap((p) => [...p]));
  const view = new DataView(all.buffer);
  const boxes = (from: number, to: number): Box[] => {
    const out: Box[] = [];
    while (from < to) {
      const size = view.getUint32(from);
      const name = String.fromCharCode(...all.subarray(from + 4, from + 8));
      expect(size, name).toBeGreaterThanOrEqual(8);
      expect(from + size, name).toBeLessThanOrEqual(to);
      out.push({ name, from: from + 8, to: from + size, inside: HOLDS.includes(name) ? boxes(from + 8, from + size) : [] });
      from += size;
    }
    expect(from).toBe(to);
    return out;
  };
  const tree = boxes(0, all.length);
  const find = (name: string, among = tree): Box | undefined => among.flatMap((b) => [b.name === name ? b : undefined, find(name, b.inside)]).find((b) => b);
  /** The numbers of a box, after its version and flags. */
  const list = (name: string): number[] => {
    const b = find(name)!;
    return Array.from({ length: (b.to - b.from - 4) / 4 }, (_, i) => view.getUint32(b.from + 4 + i * 4));
  };
  return { all, tree, find, list, view };
}

/** The pictures as an app finds them: by the table alone. */
function read(parts: readonly Uint8Array[]) {
  const { all, list } = file(parts);
  const [, many, ...sizes] = list("stsz");
  const [, ...starts] = list("stco");
  const [n, ...groups] = list("stsc");
  const each = (chunk: number) => {
    let per = 0;
    for (let i = 0; i < n; i++) if (groups[i * 3] <= chunk + 1) per = groups[i * 3 + 1];
    return per;
  };
  const out: Uint8Array[] = [];
  for (let c = 0; c < starts.length; c++) {
    let at = starts[c];
    for (let i = 0; i < each(c); i++) {
      const size = sizes[out.length];
      out.push(all.subarray(at, at + size));
      at += size;
    }
  }
  expect(out).toHaveLength(many);
  return out;
}

describe("the film's file", () => {
  it.each([1, 29, 30, 31, 60, 95])("says where each of %i pictures lies", (n) => {
    const all = samples(inTurn(n));
    const parts = mp4({ width: 1080, height: 1920, about, samples: all, made: 0 });
    expect(read(parts).map((p) => [...p])).toEqual(all.map((s) => [...s.data]));
  });

  it("has its table before its pictures, and tells how large and how long it is", () => {
    const parts = mp4({ width: 1080, height: 1920, about, samples: samples(inTurn(90)), made: Date.UTC(2027, 6, 1) });
    const { tree, find, list, view } = file(parts);
    expect(tree.map((b) => b.name)).toEqual(["ftyp", "moov", "mdat"]);
    const [, , ticks, whole] = list("mdhd");
    expect(whole / ticks).toBe(3);
    const [made, , movie, inMovie] = list("mvhd");
    expect(inMovie / movie).toBe(3);
    // A gallery puts it under the day it was made.
    expect(new Date((made - 2_082_844_800) * 1000).toISOString().slice(0, 10)).toBe("2027-07-01");
    const tkhd = find("tkhd")!;
    expect([view.getUint32(tkhd.to - 8) / 0x10000, view.getUint32(tkhd.to - 4) / 0x10000]).toEqual([1080, 1920]);
    expect(list("stss")).toEqual([2, 1, 61]);
    // One length for all of them.
    expect(list("stts")).toEqual([1, 90, 3000]);
    expect(find("ctts")).toBeUndefined();
    expect(find("edts")).toBeUndefined();
  });

  it("takes them in the order the encoder gives them, and shows them in their own", () => {
    const given = [0, 3, 1, 2, 6, 4, 5];
    const all = samples(given);
    const parts = mp4({ width: 720, height: 1280, about, samples: all, made: 0 });
    expect(read(parts).map((p) => p[0])).toEqual(given);
    const { list } = file(parts);
    expect(list("stts")).toEqual([1, 7, 3000]);
    const [runs, ...later] = list("ctts");
    const waits = Array.from({ length: runs }, (_, i) => Array<number>(later[i * 2]).fill(later[i * 2 + 1])).flat();
    const [, , begins] = list("elst");
    expect(waits.map((w, i) => (i * 3000 + w - begins) / 3000)).toEqual(given);
  });

  it("says how its colors are meant where the encoder told, and nothing where it did not", () => {
    const one = (colors?: object) => file(mp4({ width: 720, height: 1280, about, samples: samples([0]), made: 0, colors })).all;
    const has = (all: Uint8Array) => String.fromCharCode(...all).indexOf("colrnclx");
    const told = one({ primaries: "bt709", transfer: "iec61966-2-1", matrix: "bt709", fullRange: false });
    const at = has(told) + 8;
    expect([...told.subarray(at, at + 7)]).toEqual([0, 1, 0, 13, 0, 1, 0]);
    expect(has(one({ primaries: "bt709", transfer: null, matrix: "bt709" }))).toBe(-1);
    expect(has(one())).toBe(-1);
  });
});
