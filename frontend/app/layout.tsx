import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'InsightMe - Instagram Analytics',
  description: 'AI-powered Instagram analytics and insights',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">{children}</body>
    </html>
  );
}
