// The film's file (Purify Wrapped, N85): what the phone's own encoder gives, put into an mp4 with one silent track of H.264.
// Its table stands before its pictures, so that every app can show it at once. It is written out here because it is small,
// and the packages for it bring a hundred times as much.
//
// Pure: pictures in, bytes out.

/** One picture as the encoder gave it. Times in millionths of a second. */
export type Sample = { data: Uint8Array<ArrayBuffer>; key: boolean; at: number; lasts: number };

/** How its colors are meant, in the words of the browser's encoder. */
export type Meant = { primaries?: string | null; transfer?: string | null; matrix?: string | null; fullRange?: boolean | null };

export type Track = {
  width: number;
  height: number;
  /** The encoder's own description of its stream (avcC). */
  about: Uint8Array<ArrayBuffer>;
  /** In the order the encoder gave them. */
  samples: readonly Sample[];
  colors?: Meant;
  /** When it was made, in thousandths of a second: a gallery puts it in its place by that. */
  made: number;
};

/** Ticks of a second in the track, and in the whole file. */
const TICKS = 90_000;
const MOVIE = 1000;
/** So many pictures lie together in the file: one second of them. */
const TOGETHER = 30;
/** An mp4 counts its years from 1904. */
const SINCE_1904 = 2_082_844_800;

type Bytes = Uint8Array<ArrayBuffer>;

const text = (s: string): Bytes => Uint8Array.from(s, (c) => c.charCodeAt(0));
const u8 = (...v: number[]): Bytes => Uint8Array.from(v);
function numbers(v: readonly number[], size: 2 | 4): Bytes {
  const out = new Uint8Array(v.length * size);
  const view = new DataView(out.buffer);
  v.forEach((x, i) => (size === 2 ? view.setUint16(i * 2, x) : view.setUint32(i * 4, x)));
  return out;
}
const u16 = (...v: number[]) => numbers(v, 2);
const u32 = (...v: number[]) => numbers(v, 4);

function joined(parts: readonly Bytes[]): Bytes {
  const out = new Uint8Array(parts.reduce((sum, p) => sum + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

function box(name: string, ...parts: Bytes[]): Bytes {
  const inside = joined(parts);
  return joined([u32(8 + inside.length), text(name), inside]);
}
/** A box with a version and its flags. */
const full = (name: string, flags: number, ...parts: Bytes[]): Bytes => box(name, u32(flags), ...parts);

/** The same value many times over is told once: [how many, the value]. */
function runs(values: readonly number[]): number[] {
  const out: number[] = [];
  for (const v of values) {
    if (out.length && out[out.length - 1] === v) out[out.length - 2]++;
    else out.push(1, v);
  }
  return out;
}

const PRIMARIES: Record<string, number> = { bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9, smpte432: 12 };
const TRANSFER: Record<string, number> = { bt709: 1, smpte170m: 6, linear: 8, "iec61966-2-1": 13, pq: 16, hlg: 18 };
const MATRIX: Record<string, number> = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, "bt2020-ncl": 9 };

function colorBox({ primaries, transfer, matrix, fullRange }: Meant): Bytes[] {
  const known = [PRIMARIES[primaries ?? ""], TRANSFER[transfer ?? ""], MATRIX[matrix ?? ""]];
  return known.some((n) => n === undefined) ? [] : [box("colr", text("nclx"), u16(...known), u8(fullRange ? 0x80 : 0))];
}

const AS_IT_IS = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);

/** The file, in parts that stand one after another: its head, and then the pictures as they came, none of them copied. */
export function mp4({ width, height, about, samples, colors = {}, made }: Track): Bytes[] {
  const ticks = (us: number) => Math.round((us * TICKS) / 1e6);
  const shown = samples.map((s) => ticks(s.at));
  // An encoder may give a picture before one that is shown earlier. They are read in the order they came, at even times,
  // and each says how much later it is shown.
  const read = shown.toSorted((a, b) => a - b);
  const wait = Math.max(0, ...shown.map((t, i) => read[i] - t));
  const later = shown.map((t, i) => t - read[i] + wait);
  const lasts = read.map((t, i) => (i + 1 < read.length ? read[i + 1] - t : ticks(samples[i].lasts) || TICKS / 30));
  const whole = lasts.reduce((sum, d) => sum + d, 0);
  const inMovie = Math.round((whole * MOVIE) / TICKS);
  const when = Math.round(made / 1000) + SINCE_1904;

  const groups = Math.ceil(samples.length / TOGETHER);
  const rest = samples.length - (groups - 1) * TOGETHER;
  const inGroups = groups === 1 || rest === TOGETHER ? [1, rest === TOGETHER ? TOGETHER : rest, 1] : [1, TOGETHER, 1, groups, rest, 1];
  const keys = samples.flatMap((s, i) => (s.key ? [i + 1] : []));

  const head = text("isom");
  const kind = box("ftyp", head, u32(0x200), head, text("iso2"), text("avc1"), text("mp41"));
  const table = (from: number): Bytes => {
    const starts: number[] = [];
    let at = from;
    samples.forEach((s, i) => {
      if (i % TOGETHER === 0) starts.push(at);
      at += s.data.length;
    });
    const picture = box(
      "avc1",
      u32(0),
      u16(0, 1),
      u32(0, 0, 0, 0),
      u16(width, height),
      u32(0x480000, 0x480000, 0),
      u16(1),
      new Uint8Array(32),
      u16(0x18, 0xffff),
      box("avcC", about),
      ...colorBox(colors),
      box("pasp", u32(1, 1)),
    );
    const list = box(
      "stbl",
      full("stsd", 0, u32(1), picture),
      full("stts", 0, u32(runs(lasts).length / 2, ...runs(lasts))),
      ...(wait ? [full("ctts", 0, u32(runs(later).length / 2, ...runs(later)))] : []),
      full("stss", 0, u32(keys.length, ...keys)),
      full("stsc", 0, u32(inGroups.length / 3, ...inGroups)),
      full("stsz", 0, u32(0, samples.length, ...samples.map((s) => s.data.length))),
      full("stco", 0, u32(starts.length, ...starts)),
    );
    const media = box(
      "mdia",
      full("mdhd", 0, u32(when, when, TICKS, whole), u16(0x55c4, 0)),
      full("hdlr", 0, u32(0), text("vide"), u32(0, 0, 0), text("Purify"), u8(0)),
      box("minf", full("vmhd", 1, u16(0, 0, 0, 0)), box("dinf", full("dref", 0, u32(1), full("url ", 1))), list),
    );
    return box(
      "moov",
      full("mvhd", 0, u32(when, when, MOVIE, inMovie, 0x10000), u16(0x100, 0), u32(0, 0), AS_IT_IS, u32(0, 0, 0, 0, 0, 0), u32(2)),
      box(
        "trak",
        full("tkhd", 3, u32(when, when, 1, 0, inMovie, 0, 0), u16(0, 0, 0, 0), AS_IT_IS, u32(width * 0x10000, height * 0x10000)),
        // The first picture then stands a little after the beginning, and this says where.
        ...(wait ? [box("edts", full("elst", 0, u32(1, inMovie, wait, 0x10000)))] : []),
        media,
      ),
    );
  };
  // Where the pictures begin is known once the table has been written: it is as long with any numbers in it.
  const before = kind.length + table(0).length + 8;
  const inside = samples.reduce((sum, s) => sum + s.data.length, 0);
  return [kind, table(before), joined([u32(8 + inside), text("mdat")]), ...samples.map((s) => s.data)];
}
