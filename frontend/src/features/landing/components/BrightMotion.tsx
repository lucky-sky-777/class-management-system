import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { BR_EASE_OUT, waveDelay } from "../utils/motion";

export function ScrollReveal({
  children,
  className,
  delay = 0,
  distance = 18,
  scale = 1,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
  scale?: number;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: distance, scale }}
      whileInView={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={
        prefersReduced
          ? { duration: 0.2, delay: 0 }
          : { duration: 0.56, delay, ease: BR_EASE_OUT }
      }
    >
      {children}
    </motion.div>
  );
}

export function WaveItem({
  children,
  index,
  className,
}: {
  children: ReactNode;
  index: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
      whileInView={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={
        prefersReduced
          ? { duration: 0.18, delay: 0 }
          : { duration: 0.48, delay: waveDelay(index), ease: BR_EASE_OUT }
      }
    >
      {children}
    </motion.div>
  );
}

export function AnimatedMetric({
  target,
  padZero = true,
  className,
  style,
}: {
  target: number;
  padZero?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView || prefersReduced) return;

    const duration = 650;
    const start = performance.now();
    let frameId = 0;

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [inView, prefersReduced, target]);

  const displayed = prefersReduced ? target : value;
  const formatted = padZero ? String(displayed).padStart(2, "0") : String(displayed);

  return (
    <span ref={ref} className={className} style={style}>
      {formatted}
    </span>
  );
}
