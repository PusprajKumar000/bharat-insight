'use client';

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Database, Brain, LineChart } from 'lucide-react';

const steps = [
  {
    icon: <Database size={28} />,
    title: 'Connect Data',
    description: 'Load and explore 100K+ rows of Indian government data across all states and departments.',
  },
  {
    icon: <Brain size={28} />,
    title: 'Analyze with AI',
    description: 'Ask questions in natural language. Gemini AI understands your data context and provides insights.',
  },
  {
    icon: <LineChart size={28} />,
    title: 'Get Insights',
    description: 'Interactive charts, exportable reports, and actionable recommendations for better governance.',
  },
];

export function HowItWorks() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section className="py-24 px-4" ref={ref}>
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            How It Works
          </h2>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            Three simple steps to unlock the power of India&apos;s data.
          </p>
        </motion.div>

        <div className="relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-12 left-[16.67%] right-[16.67%] h-px bg-linear-to-r from-purple-600 via-blue-600 to-cyan-600" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.2 }}
                className="relative text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 text-purple-400 mb-4 relative z-10">
                  {step.icon}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-sm text-zinc-400">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
