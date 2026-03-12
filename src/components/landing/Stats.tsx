'use client';

import { motion, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';

const stats = [
  { label: 'Data Points', value: 100000, suffix: '+', prefix: '' },
  { label: 'States', value: 28, suffix: '', prefix: '' },
  { label: 'Departments', value: 10, suffix: '+', prefix: '' },
  { label: 'Real-time AI', value: 0, suffix: '', prefix: '', isText: true, text: 'Real-time AI' },
];

function CountUp({ end, duration = 2 }: { end: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView || end === 0) return;
    let start = 0;
    const step = end / (duration * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [isInView, end, duration]);

  return <span ref={ref}>{count.toLocaleString('en-IN')}</span>;
}

export function Stats() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <section className="py-16 px-4" ref={ref}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
        className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8"
      >
        {stats.map((stat) => (
          <div key={stat.label} className="text-center">
            <div className="text-3xl sm:text-4xl font-bold text-white mb-1">
              {stat.prefix}
              {stat.isText ? (
                <span className="bg-linear-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent text-2xl sm:text-3xl">
                  {stat.text}
                </span>
              ) : (
                <>
                  <CountUp end={stat.value} />
                  {stat.suffix}
                </>
              )}
            </div>
            {!stat.isText && (
              <div className="text-sm text-zinc-500">{stat.label}</div>
            )}
          </div>
        ))}
      </motion.div>
    </section>
  );
}
