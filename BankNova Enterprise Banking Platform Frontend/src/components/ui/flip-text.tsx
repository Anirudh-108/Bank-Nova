import * as React from "react";
import { cn } from "@/lib/utils";
import "./flip-text.css";

function Letters({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <span
          key={i}
          className="rw-letter"
          style={{ "--i": i } as React.CSSProperties}
        >
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </>
  );
}

/**
 * Cycles through a list of words, flipping each letter up and the next word's letters down into place.
 * The slot is as wide as the longest word, so surrounding text never shifts.
 */
export function RotatingWords({
  words,
  interval = 3000,
  className,
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const [pos, setPos] = React.useState({ cur: 0, prev: -1 });

  React.useEffect(() => {
    if (words.length < 2) return;
    const id = window.setInterval(
      () =>
        setPos((p) => ({
          cur: (p.cur + 1) % words.length,
          prev: p.cur,
        })),
      interval,
    );
    return () => window.clearInterval(id);
  }, [words.length, interval]);

  return (
    <span className={cn("rw", className)}>
      <span className="sr-only">{words[pos.cur]}</span>
      {words.map((w, i) => (
        <span
          key={w}
          aria-hidden="true"
          className="rw-word"
          data-state={
            i === pos.cur
              ? pos.prev === -1
                ? "show"
                : "in"
              : i === pos.prev
                ? "out"
                : "wait"
          }
        >
          <Letters text={w} />
        </span>
      ))}
    </span>
  );
}

/** A key word that flips in letter by letter the first time it scrolls into view. */
export function FlipText({
  children,
  className,
  delay = 0,
}: {
  children: string;
  className?: string;
  delay?: number;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [on, setOn] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || on) return;
    if (typeof IntersectionObserver === "undefined") {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [on]);

  return (
    <span
      ref={ref}
      className={cn("rw-flip", className)}
      data-on={on}
      style={{ "--d": `${delay}ms` } as React.CSSProperties}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className="inline-flex">
        <Letters text={children} />
      </span>
    </span>
  );
}
