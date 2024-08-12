import React from 'react';
import FaturasResumo from '@/components/FaturasResumo';
import Sidebar from '@/components/Menu';

export default function Faturas() {
    return (
        <div className='p-10'>
            <Sidebar />
            <h1 className="text-center text-4xl font-extrabold tracking-tight lg:text-5xl">
                Lista De Faturas de Transportadoras Separadas
            </h1>
            <FaturasResumo />
        </div>
    );
}