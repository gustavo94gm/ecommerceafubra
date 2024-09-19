import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/Menu';
import SkeletonLoader from './Skeleton';

const FaturasResumo = dynamic(() => import('./FaturasResumo'), {
  suspense: true,
  ssr: false,
  loading: () => <SkeletonLoader />,
});

export default function Faturas() {
  return (
    <div>
      <Sidebar />
      <h1 className="text-center text-4xl font-extrabold tracking-tight lg:text-5xl">
        Lista De Faturas de Transportadoras Separadas
      </h1>
      <Suspense fallback={<SkeletonLoader />}>
        <FaturasResumo />
      </Suspense>
    </div>
  );
}
