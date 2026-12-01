import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isSchool, schools } from '../../lib/portfolio-visits';
import HomePage from '../page';

export const dynamicParams = false;

export const metadata: Metadata = {
  alternates: { canonical: 'https://taebin.link/' },
};

export function generateStaticParams() {
  return Object.keys(schools).map(school => ({ school }));
}

export default async function SchoolPage({ params }: { params: Promise<{ school: string }> }) {
  const { school } = await params;
  if (!isSchool(school)) notFound();
  return <HomePage />;
}
