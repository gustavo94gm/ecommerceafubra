import React from 'react';
import { Popover, PopoverTrigger, PopoverContent } from './ui/popover';

const ResumoPorMes = ({ totaisPorMes, totaisPorTransportadora, transportadorasList }) => (
    <div className='mt-5 mb-10 mx-10'>
        <h3 className='scroll-m-20 text-2xl font-semibold tracking-tight mr-4'>Resumo por Mês:</h3>
        {Object.keys(totaisPorMes).map(mesAno => (
            <Popover key={mesAno}>
                <PopoverTrigger asChild className='flex'>
                    <button className='text-xl font-semibold text-green-700 hover:underline'>{mesAno}</button>
                </PopoverTrigger>
                <PopoverContent className='p-4 ml-10 bg-white shadow-lg rounded-lg w-full'>
                    <h4 className='text-lg font-semibold'>{mesAno}</h4>
                    <p>Valor Total das Faturas: R$ {totaisPorMes[mesAno].totalFaturas.toFixed(2)}</p>
                    <p>Valor Total Pago pelos Clientes: R$ {totaisPorMes[mesAno].totalPagoClientes.toFixed(2)}</p>
                    <p>Diferença: R$ {totaisPorMes[mesAno].diferenca.toFixed(2)}</p>
                    <div className='mt-4'>
                        <h5 className='text-md font-semibold'>Detalhes por Transportadora:</h5>
                        {Object.keys(totaisPorTransportadora[mesAno]).map(transportadora => (
                            <Popover key={transportadora}>
                                <PopoverTrigger asChild className='flex'>
                                    <button className='text-md font-semibold text-blue-700 hover:underline'>{transportadorasList.find(t => t.value === transportadora)?.label || transportadora}</button>
                                </PopoverTrigger>
                                <PopoverContent className='p-4 ml-10 bg-white shadow-lg rounded-lg w-full'>
                                    <h6 className='text-md font-semibold'>{transportadorasList.find(t => t.value === transportadora)?.label || transportadora}</h6>
                                    <p>Valor Total das Faturas: R$ {totaisPorTransportadora[mesAno][transportadora].totalFaturas.toFixed(2)}</p>
                                    <p>Valor Total Pago pelos Clientes: R$ {totaisPorTransportadora[mesAno][transportadora].totalPagoClientes.toFixed(2)}</p>
                                    <p>Diferença: R$ {totaisPorTransportadora[mesAno][transportadora].diferenca.toFixed(2)}</p>
                                </PopoverContent>
                            </Popover>
                        ))}
                    </div>
                </PopoverContent>
            </Popover>
        ))}
    </div>
);

export default React.memo(ResumoPorMes);