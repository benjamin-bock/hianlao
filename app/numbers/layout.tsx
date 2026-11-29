import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Lao numbers trainer — read, write & hear Lao numerals',
  description:
    'Type any number and instantly see the Lao numerals (໑໒໓) and the full Lao words (ສາມພັນສີ່ຮ້ອຍ…), then drill with a number quiz from 0 to 99,999,999.',
  alternates: { canonical: '/numbers' },
};

export default function NumbersLayout({ children }: { children: ReactNode }) {
  return children;
}
