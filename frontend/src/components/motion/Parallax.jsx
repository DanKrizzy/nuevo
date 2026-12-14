import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export default function Parallax({ children, className = '', speed = 95, scale = 1.08 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [speed, -speed]);
  const scaleValue = useTransform(scrollYProgress, [0, 1], [scale, scale + 0.08]);

  return (
    <motion.div
      ref={ref}
      style={reduce ? {} : { y, scale: scaleValue }}
      className={className}
      aria-hidden="true"
    >
      {children}
    </motion.div>
  );
}

export function HeroParallax({ children, className = '' }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 245]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.03, 1.18]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.48]);

  return (
    <motion.div
      ref={ref}
      style={reduce ? {} : { y, scale, opacity }}
      className={className}
      aria-hidden="true"
    >
      {children}
    </motion.div>
  );
}
