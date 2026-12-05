'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center bg-brand-offwhite px-6 text-center">
      <h1 className="text-9xl font-serif text-brand-green opacity-20 absolute -z-10 select-none">404</h1>
      <h2 className="text-4xl font-playfair font-bold text-brand-charcoal mb-4">Page Not Found</h2>
      <p className="text-gray-600 max-w-md mb-8">
        We couldn&apos;t find the page you were looking for. It might have been moved or doesn&apos;t exist.
      </p>
      <Link href="/">
        <Button size="lg">Return Home</Button>
      </Link>
    </div>
  );
}
