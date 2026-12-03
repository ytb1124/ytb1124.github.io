import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ImageLightbox } from './components/image-lightbox';
import { PortfolioVisitTracker } from './components/portfolio-visit-tracker';
import './pretendard.css';
import './globals.css';
import './reading.css';
import './finish.css';

export const metadata: Metadata = {
  title: 'Taebin Yoo',
  description: 'Taebin Yoo · Music Technology & Sound Engineer · Spatial audio research',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}<ImageLightbox /><Suspense fallback={null}><PortfolioVisitTracker /></Suspense></body>
    </html>
  );
}
