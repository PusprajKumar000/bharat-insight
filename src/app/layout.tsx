import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Bharat-Insight | AI-Driven Data Platform for India',
  description: 'AI-powered analytics platform for Indian government data. Explore 100,000+ records across 28 states, 10+ departments with real-time insights powered by Google Gemini.',
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'Bharat-Insight | AI-Driven Data Platform for India',
    description: 'Unlock India\'s data intelligence with AI-powered analytics.',
    type: 'website',
    locale: 'en_IN',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
