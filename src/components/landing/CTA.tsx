'use client';

import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Mail } from 'lucide-react';

export function CTA() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const [email, setEmail] = useState('');

  return (
    <section id="contact" className="py-24 px-4" ref={ref}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
        className="max-w-3xl mx-auto text-center rounded-3xl bg-linear-to-br from-purple-900/50 to-blue-900/50 border border-purple-500/20 p-12"
      >
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
          Ready to Transform Your Data?
        </h2>
        <p className="text-zinc-400 mb-8 max-w-lg mx-auto">
          Join thousands of government analysts using Bharat-Insight to make data-driven decisions.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <Input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<Mail size={16} />}
            className="flex-1"
          />
          <Button variant="gradient" size="md">
            Get Early Access
          </Button>
        </div>
      </motion.div>
    </section>
  );
}
