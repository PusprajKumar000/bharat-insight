'use client';

import Link from 'next/link';
import { Github, Twitter, Linkedin, Heart } from 'lucide-react';

const footerLinks = {
  Product: ['Features', 'Pricing', 'Documentation', 'API'],
  Company: ['About', 'Blog', 'Careers', 'Contact'],
  Resources: ['Tutorials', 'Examples', 'Community', 'Support'],
  Legal: ['Privacy', 'Terms', 'Security', 'Compliance'],
};

export function Footer() {
  return (
    <footer className="border-t border-zinc-800 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-8">
          <div className="col-span-2 md:col-span-1">
            <span className="text-lg font-bold bg-linear-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Bharat-Insight
            </span>
            <p className="text-sm text-zinc-500 mt-2 flex items-center gap-1">
              Built with <Heart size={12} className="text-red-500" /> for India
            </p>
          </div>
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-sm font-semibold text-white mb-3">{category}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link}>
                    <Link href="#" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-zinc-800">
          <p className="text-sm text-zinc-600">
            &copy; {new Date().getFullYear()} Bharat-Insight. All rights reserved.
          </p>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <Link href="#" className="text-zinc-500 hover:text-white transition-colors"><Github size={18} /></Link>
            <Link href="#" className="text-zinc-500 hover:text-white transition-colors"><Twitter size={18} /></Link>
            <Link href="#" className="text-zinc-500 hover:text-white transition-colors"><Linkedin size={18} /></Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
