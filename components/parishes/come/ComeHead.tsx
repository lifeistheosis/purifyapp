import { Print } from "@/components/ui/Print";
import { carryKey } from "@/lib/art/art";

/** Our own two drawings, cut for this page at the size a phone draws them (scripts/art/build.mjs). */
const SCENES = [
  { id: "church", src: "/art/come.v2" },
  { id: "door", src: "/art/door.v2" },
] as const;

/**
 * The head of both pages (N28): the church of Find a parish, far off on its hill. When the friend says yes, or the
 * invitation is on its way, it comes near until its door stands open (./come.css, data-at="door").
 */
export function ComeHead() {
  return (
    <div aria-hidden className="come-head under-topbar pointer-events-none" data-carry-into={carryKey("parish")} data-mock-allow="mirror" data-mock-why="a picture, which stands as it was drawn in every language">
      {SCENES.map(({ id, src }) => (
        <div key={id} className="come-scene" data-scene={id}>
          <Print src={`${src}.webp`} avif={`${src}.avif`} />
          <picture>
            <source type="image/avif" srcSet={`${src}.avif`} />
            <img src={`${src}.webp`} alt="" width={1600} height={1195} decoding={id === "church" ? "sync" : "async"} className="printed" />
          </picture>
        </div>
      ))}
      <div className="come-melt" />
    </div>
  );
}
