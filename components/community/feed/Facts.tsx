import { Fragment, type ReactNode } from "react";

/**
 * Facts on one quiet line, parted by middle dots. Each stays whole, and one
 * that goes to a line of its own leaves the dot behind it, so that with the
 * phone's largest letters no line begins with one.
 */
export function Facts({ of }: { of: readonly ReactNode[] }) {
  const facts = of.filter(Boolean);
  return facts.map((fact, i) => (
    <Fragment key={i}>
      <span className="inline-block">
        {fact}
        {i < facts.length - 1 ? <span aria-hidden> ·</span> : null}
      </span>{" "}
    </Fragment>
  ));
}
