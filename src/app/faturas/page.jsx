import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/Menu';

const FaturasResumo = dynamic(() => import('./FaturasResumo'), {
  suspense: true,
  ssr: false,
});

export default function Faturas() {
  return (
    <div className='flex'>
      <Sidebar />
      <div className='mt-28 p-10'>
        <h1 className="text-center text-4xl font-extrabold tracking-tight lg:text-5xl">
          Lista De Faturas de Transportadoras Separadas
        </h1>
        <FaturasResumo />
      </div>
    </div>
  );
}
