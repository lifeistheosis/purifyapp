// The server's day moved to DAY (an ISO time): NODE_OPTIONS="--require <this>" DAY=2027-01-18T14:20:00Z npx next start
if (process.env.DAY) {
  const Real = Date;
  const shift = new Real(process.env.DAY).getTime() - Real.now();
  const Moved = class Date extends Real {
    constructor(...a) {
      if (a.length) super(...a);
      else super(Real.now() + shift);
    }
  };
  // Its own, not inherited: the site's proxy runs in a room of its own that copies them.
  Object.defineProperties(Moved, {
    now: { value: () => Real.now() + shift, writable: true, configurable: true },
    parse: { value: (s) => Real.parse(s), writable: true, configurable: true },
    UTC: { value: (...a) => Real.UTC(...a), writable: true, configurable: true },
  });
  globalThis.Date = Moved;
}
