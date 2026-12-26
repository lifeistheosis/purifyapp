/**
 * A tar archive, the plain kind every computer opens (POSIX ustar): for each
 * file a header of 512 bytes and the file filled up to a whole block, then two
 * empty blocks. The dates are left at zero, so the same files always make the
 * same archive.
 */
const BLOCK = 512;

function header(name: string, size: number): Buffer {
  if (Buffer.byteLength(name) > 100) throw new Error(`tar: this name is too long for its header: ${name}`);
  const h = Buffer.alloc(BLOCK);
  h.write(name, 0, "utf8");
  h.write("0000644\0", 100, "ascii"); // who may read it
  h.write("0000000\0", 108, "ascii");
  h.write("0000000\0", 116, "ascii");
  h.write(`${size.toString(8).padStart(11, "0")}\0`, 124, "ascii");
  h.write(`${"0".repeat(11)}\0`, 136, "ascii");
  h.write(" ".repeat(8), 148, "ascii"); // the checksum's own place counts as spaces
  h.write("0", 156, "ascii"); // a plain file
  h.write("ustar\u000000", 257, "ascii");
  const sum = h.reduce((n, byte) => n + byte, 0);
  h.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148, "ascii");
  return h;
}

export function tar(files: readonly { name: string; body: Buffer }[]): Buffer {
  return Buffer.concat([
    ...files.flatMap((f) => [header(f.name, f.body.length), f.body, Buffer.alloc((BLOCK - (f.body.length % BLOCK)) % BLOCK)]),
    Buffer.alloc(BLOCK * 2),
  ]);
}
