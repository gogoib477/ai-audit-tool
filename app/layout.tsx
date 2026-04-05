import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Website Audit Tool',
  description:
    'Instantly audit any website with AI. Get actionable insights on SEO, performance, accessibility, and more.',
  keywords: ['website audit', 'SEO tool', 'AI analysis', 'performance audit'],
  openGraph: {
    title: 'AI Website Audit Tool',
    description: 'Instantly audit any website with AI.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
