'use client';

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  Table2, Sparkles, Building2, Filter, Command, Shield
} from 'lucide-react';

const features = [
  {
    title: 'High-Performance Data Grid',
    description: 'Virtualized table rendering 100K+ rows smoothly with sorting, filtering, and column resizing.',
    icon: <Table2 size={24} />,
    span: 'col-span-1 md:col-span-2',
    preview: (
      <div className="mt-4 space-y-1.5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex gap-2">
            <div className="h-5 w-8 bg-zinc-800 rounded text-[9px] text-zinc-500 flex items-center justify-center">{i}</div>
            <div className="h-5 flex-1 bg-zinc-800 rounded" />
            <div className="h-5 w-20 bg-zinc-800 rounded" />
            <div className="h-5 w-16 bg-emerald-500/20 rounded text-[9px] text-emerald-400 flex items-center justify-center">Active</div>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: 'AI-Powered Insights',
    description: 'Ask questions in natural language and get instant, data-driven answers powered by Google Gemini.',
    icon: <Sparkles size={24} />,
    span: 'col-span-1',
    preview: (
      <div className="mt-4 space-y-2">
        <div className="bg-blue-600/20 rounded-lg px-3 py-1.5 text-[10px] text-blue-300 ml-auto w-fit">Top states by spend?</div>
        <div className="bg-zinc-800 rounded-lg px-3 py-2 text-[10px] text-zinc-400 typing-animation">
          Maharashtra leads with ₹42.3Cr...
        </div>
      </div>
    ),
  },
  {
    title: 'Multi-Tenant Architecture',
    description: 'Switch between government departments seamlessly. Each department gets its own branding and data context.',
    icon: <Building2 size={24} />,
    span: 'col-span-1',
    preview: (
      <div className="mt-4 space-y-1">
        {['Health', 'Education', 'Finance'].map((d, i) => (
          <div key={d} className="flex items-center gap-2 px-2 py-1 rounded text-[10px]">
            <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-emerald-500' : i === 1 ? 'bg-blue-500' : 'bg-purple-500'}`} />
            <span className="text-zinc-400">{d}</span>
            {i === 0 && <span className="text-emerald-400 ml-auto">✓</span>}
          </div>
        ))}
      </div>
    ),
  },
  {
    title: 'Real-time Filters',
    description: 'Multi-select dropdowns, fuzzy search, and filter chips for instant data exploration.',
    icon: <Filter size={24} />,
    span: 'col-span-1 md:col-span-2',
    preview: (
      <div className="mt-4 flex flex-wrap gap-1.5">
        {['Maharashtra', '2024', 'Active', 'Health'].map((f) => (
          <span key={f} className="px-2 py-0.5 bg-zinc-800 rounded-full text-[10px] text-zinc-400 border border-zinc-700">
            {f} ×
          </span>
        ))}
      </div>
    ),
  },
  {
    title: 'Command Palette',
    description: 'Press ⌘K to quickly navigate, switch departments, or trigger actions from anywhere.',
    icon: <Command size={24} />,
    span: 'col-span-1',
    preview: (
      <div className="mt-4 bg-zinc-800/50 border border-zinc-700 rounded-lg p-2">
        <div className="text-[10px] text-zinc-500 mb-1">Quick Actions</div>
        <kbd className="px-1.5 py-0.5 bg-zinc-700 rounded text-[10px] text-zinc-300">⌘K</kbd>
      </div>
    ),
  },
  {
    title: 'Role-Based Access',
    description: 'Admin and Viewer roles with granular permissions for data management and read-only access.',
    icon: <Shield size={24} />,
    span: 'col-span-1',
    preview: (
      <div className="mt-4 flex gap-3">
        <div className="flex items-center gap-1.5 px-2 py-1 bg-red-500/10 border border-red-500/20 rounded text-[10px] text-red-400">
          Admin
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 bg-blue-500/10 border border-blue-500/20 rounded text-[10px] text-blue-400">
          Viewer
        </div>
      </div>
    ),
  },
];

export function BentoGrid() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="features" className="py-24 px-4" ref={ref}>
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Platform Features
          </h2>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            Everything you need to analyze and understand Indian government data at scale.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`${feature.span} bg-zinc-900 border border-zinc-800 rounded-2xl p-6 hover:border-zinc-700 transition-colors`}
            >
              <div className="text-purple-400 mb-3">{feature.icon}</div>
              <h3 className="text-lg font-semibold text-white mb-1">{feature.title}</h3>
              <p className="text-sm text-zinc-400">{feature.description}</p>
              {feature.preview}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
