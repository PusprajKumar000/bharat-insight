'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { ArrowRight } from 'lucide-react';

const barData = [
  { state: 'MH', value: 85 },
  { state: 'UP', value: 72 },
  { state: 'KA', value: 68 },
  { state: 'TN', value: 78 },
  { state: 'GJ', value: 65 },
  { state: 'RJ', value: 55 },
  { state: 'WB', value: 60 },
  { state: 'KL', value: 70 },
];

function AnimatedChart() {
  return (
    <div className="flex items-end gap-2 h-48 px-4">
      {barData.map((item, i) => (
        <div key={item.state} className="flex flex-col items-center gap-1 flex-1 h-full">
          <div className="w-full h-full flex items-end">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${item.value}%` }}
              transition={{ duration: 0.8, delay: i * 0.1, ease: 'easeOut' }}
              className="w-full rounded-t-md bg-linear-to-t from-purple-600 to-cyan-500 min-w-5"
            />
          </div>
          <span className="text-[10px] text-zinc-500">{item.state}</span>
        </div>
      ))}
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
      {/* Background orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[128px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/20 rounded-full blur-[128px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-blue-600/10 rounded-full blur-[128px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-6">
            <span className="bg-linear-to-r from-purple-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Unlock India&apos;s
            </span>
            <br />
            <span className="text-white">Data Intelligence</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-zinc-400 mb-8">
            AI-powered analytics platform for Indian government data. Explore 100,000+ records 
            across 28 states, 10+ departments with real-time insights powered by Google Gemini.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
        >
          <Link href="/dashboard">
            <Button variant="gradient" size="lg">
              Explore Dashboard <ArrowRight size={18} />
            </Button>
          </Link>
          <Link href="#pricing">
            <Button variant="outline" size="lg">
              View Pricing
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="max-w-md mx-auto bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-zinc-400">State-wise Performance</span>
            <span className="text-xs text-zinc-600">2024</span>
          </div>
          <AnimatedChart />
        </motion.div>
      </div>
    </section>
  );
}
