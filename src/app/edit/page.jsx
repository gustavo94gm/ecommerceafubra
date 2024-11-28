import React from 'react';
import Sidebar from '@/components/Menu';
import EditarFaturaComponent from './EditarFaturaComponent';

export const metadata = {
    title: "Editar Fatura",
    description: "Edição em Massa de CTes",
};

export default function EditarFatura() {
  return (
    <div className='flex'>
      <Sidebar />
      <div className='mt-28 p-10 w-full'>
        <h1 className="text-center text-4xl font-extrabold tracking-tight lg:text-5xl mb-10">
          Edição em Massa de CTes
        </h1>
        <EditarFaturaComponent />
      </div>
    </div>
  );
}