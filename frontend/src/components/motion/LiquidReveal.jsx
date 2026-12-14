import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

const easeInOut = (value) =>
  value < 0.5 ? 2 * value * value : 1 - Math.pow(-2 * value + 2, 2) / 2;

const buildWave = (value) => {
  const progress = easeInOut(value);
  const edge = 100 - progress * 100;
  const amplitude = Math.sin(Math.PI * value) * 8.5;
  const phase = value * 10.5;
  const steps = 30;
  const points = [];

  for (let index = 0; index <= steps; index += 1) {
    const x = (index / steps) * 100;
    const wave =
      Math.sin(index * 0.78 + phase) * 0.58 +
      Math.sin(index * 1.46 - phase * 0.7) * 0.28 +
      Math.sin(index * 2.35 + phase * 0.35) * 0.14;
    const y = Math.max(0, Math.min(100, edge + wave * amplitude - 1.5));
    points.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }

  return `polygon(0% 100%, ${points.join(', ')}, 100% 100%)`;
};

export default function LiquidReveal({
  children,
  className = '',
  as = 'div',
  style,
  ...rest
}) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'start 0.68'],
  });
  const clipPath = useTransform(scrollYProgress, buildWave);
  const Tag = as;
  const MotionTag = as === 'section' ? motion.section : motion.div;

  if (reduce) {
    return (
      <Tag ref={ref} className={className} style={style} {...rest}>
        {children}
      </Tag>
    );
  }

  return (
    <MotionTag
      ref={ref}
      className={className}
      style={{
        clipPath,
        WebkitClipPath: clipPath,
        willChange: 'clip-path',
        ...style,
      }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}
