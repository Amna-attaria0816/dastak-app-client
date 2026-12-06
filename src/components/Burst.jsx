import { motion } from "framer-motion";

const COLORS = ["#7C5CFF", "#FF5C93", "#FFB088", "#5EE6C8", "#FFD166"];

// A one-shot confetti pop. Mount it (with a changing key) to play it; it cleans itself visually.
export default function Burst({ count = 22 }) {
  return (
    <span className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const distance = 90 + (i % 4) * 28;
        return (
          <motion.i
            key={i}
            className="absolute h-2.5 w-2.5 rounded-sm"
            style={{ background: COLORS[i % COLORS.length] }}
            initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
            animate={{ x: Math.cos(angle) * distance, y: Math.sin(angle) * distance + 30, scale: [0, 1.2, 0.8], rotate: 260, opacity: [1, 1, 0] }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
        );
      })}
    </span>
  );
}
