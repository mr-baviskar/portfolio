import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*";

/** Terminal-style text scramble on hover. */
export function ShuffleText({ children, className }: { children: string; className?: string }) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(children);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setDisplay(children);
  }, [children]);

  useEffect(() => () => {
    if (timer.current) window.clearInterval(timer.current);
  }, []);

  const scramble = () => {
    if (reduce) return;
    if (timer.current) window.clearInterval(timer.current);
    let frame = 0;
    timer.current = window.setInterval(() => {
      setDisplay(
        children
          .split("")
          .map((ch, i) => {
            if (ch === " ") return " ";
            return i < frame ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join(""),
      );
      frame += 1;
      if (frame > children.length) {
        if (timer.current) window.clearInterval(timer.current);
        setDisplay(children);
      }
    }, 26);
  };

  return (
    <span className={className} onMouseEnter={scramble}>
      {display}
    </span>
  );
}
