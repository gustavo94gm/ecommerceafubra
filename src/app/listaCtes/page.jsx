'use client';
import React from 'react';
import Transport from './Transport';
import TransportadorasTable from './TransportadorasTable';
import Sidebar from '@/components/Menu';

export default function Home() {

  return (
    <>
      <div>
        <title>Lista Geral Transportadoras</title>
        <Sidebar />
      </div>
      <div>
        <div className='mt-10'>
          <h1 className="scroll-m-20 text-center text-4xl font-extrabold tracking-tight lg:text-5xl">
            Lista CTe-s de Transportadoras
          </h1>
          <TransportadorasTable />
        </div>
      </div>
    </>
  );
}