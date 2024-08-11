import React from 'react';
import FaturasAccordion from '@/components/FaturasAccordion';

export default function Faturas() {
    return (
        <div className='p-10'>
            <h1 className="text-center text-4xl font-extrabold tracking-tight lg:text-5xl">
                Lista De Faturas de Transportadoras Separadas
            </h1>
            <FaturasAccordion />
        </div>
    );
}