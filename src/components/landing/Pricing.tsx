'use client';

import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Check } from 'lucide-react';

const plans = [
  {
    name: 'Starter',
    price: '₹0',
    period: '/month',
    subtitle: 'For individual exploration',
    features: ['Read-only dashboard access', 'Basic filters and charts', 'Community support'],
    cta: 'Start Free',
    variant: 'outline' as const,
  },
  {
    name: 'Professional',
    price: '₹1,499',
    period: '/month',
    subtitle: 'For analysts and teams',
    features: ['Advanced analytics insights', 'Export CSV and reports', 'Priority email support'],
    cta: 'Choose Professional',
    variant: 'gradient' as const,
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    subtitle: 'For government departments',
    features: ['Dedicated onboarding', 'SLA and compliance support', 'Custom integration options'],
    cta: 'Contact Sales',
    variant: 'outline' as const,
  },
];

export function Pricing() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="pricing" className="py-24 px-4" ref={ref}>
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Simple, Transparent Pricing</h2>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            Pick a plan based on your analytics needs. Upgrade anytime as your usage grows.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`rounded-2xl border p-6 bg-zinc-900 ${
                plan.highlighted ? 'border-purple-500/50' : 'border-zinc-800'
              }`}
            >
              <div className="mb-5">
                <h3 className="text-xl font-semibold text-white">{plan.name}</h3>
                <p className="text-sm text-zinc-500 mt-1">{plan.subtitle}</p>
              </div>

              <div className="mb-6">
                <span className="text-3xl font-bold text-white">{plan.price}</span>
                <span className="text-zinc-500">{plan.period}</span>
              </div>

              <ul className="space-y-3 mb-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-zinc-300">
                    <Check size={16} className="text-purple-400 mt-0.5 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link href={plan.name === 'Enterprise' ? '#contact' : '/signup'}>
                <Button variant={plan.variant} className="w-full">
                  {plan.cta}
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
