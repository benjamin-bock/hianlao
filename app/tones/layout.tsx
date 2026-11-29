import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Lao tone trainer — hear & master the 6 tones',
  description:
    'Train your ear for the 6 Lao tones: interactive contour charts, minimal pairs (khao = rice / white / nine…), and a listen-and-identify quiz with audio.',
  alternates: { canonical: '/tones' },
};

export default function TonesLayout({ children }: { children: ReactNode }) {
  return children;
}
