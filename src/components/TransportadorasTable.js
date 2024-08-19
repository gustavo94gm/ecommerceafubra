import React, { useEffect, useState } from 'react';
import { Table, TableHeader, TableRow, TableCell, TableBody } from '@/components/ui/table';
import axios from 'axios';
import { ScrollArea, ScrollBar } from './ui/scroll-area';
import { transportadoras } from './Transport';

const TransportadorasTable = () => {
    const [faturas, setFaturas] = useState([]);
    const [benefitNames, setBenefitNames] = useState({});

    useEffect(() => {
        const fetchFaturas = async () => {
            try {
                const response = await axios.get('/api/getCte');
                setFaturas(response.data);
            } catch (error) {
                console.error('Erro ao buscar faturas:', error.message);
            }
        };

        fetchFaturas();
    }, []);

    useEffect(() => {
        const fetchBenefitNames = async (orderId) => {
            if (!orderId.endsWith('-01')) {
                return;
            }
    
            try {
                const response = await axios.get(`/api/vtex/getDiscontos?orderId=${orderId}`);
                setBenefitNames(prev => ({ ...prev, [orderId]: response.data.names || '' }));
            } catch (error) {
                console.error('Erro ao buscar benefícios:', error.message);
                setBenefitNames(prev => ({ ...prev, [orderId]: '' }));
            }
        };
    
        faturas.forEach(fatura => {
            fatura.ctes.forEach(cte => {
                fetchBenefitNames(cte.idDoPedido);
            });
        });
    }, [faturas]);

    const formatValue = (value) => {
        if (typeof value === 'number') {
            return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        }
        return value;
    };

    const getColorClass = (value) => {
        if (typeof value === 'number') {
            return value < 0 ? 'text-red-500' : 'text-green-500';
        }
        return '';
    };

    const calculateDifference = (valorCte, valorPagoCliente) => {
        return valorPagoCliente - valorCte;
    };

    const getTransportadoraLabel = (value) => {
        const transportadora = transportadoras.find(t => t.value === value);
        return transportadora ? transportadora.label : value;
    };

    return (
        <div className="p-10">
            <ScrollArea className='w-full rounded-md border'>
                <Table className="min-w-full divide-y divide-gray-200">
                    <TableHeader className="bg-gray-50">
                        <TableRow>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Número da Fatura</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Chave de acesso NF-e</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor Total da fatura</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor CTE</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor pago pelo cliente</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Diferença entre valores pagos</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transportadora</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID do pedido</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descontos</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Número CT-e</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">UF de envio</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Município Inicial</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">UF Final</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Município Final</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data do pedido</TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="bg-white divide-y divide-gray-200">
                        {faturas.map((fatura) => (
                            fatura.ctes.map((cte) => (
                                <TableRow key={cte.id}>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">{fatura.numeroDaFatura}</TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">{cte.chave}</TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">{formatValue(fatura.valorTotalFatura)}</TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">{formatValue(cte.valorCteTransportadora)}</TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">{formatValue(cte.valorPagoCliente)}</TableCell>
                                    <TableCell className={`px-6 py-4 whitespace-nowrap ${getColorClass(calculateDifference(cte.valorCteTransportadora, cte.valorPagoCliente))}`}>
                                        {formatValue(calculateDifference(cte.valorCteTransportadora, cte.valorPagoCliente))}
                                    </TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">{getTransportadoraLabel(fatura.transportadora.nome)}</TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">{cte.idDoPedido}</TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">
                                        {benefitNames[cte.idDoPedido] || ''}
                                    </TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">{cte.nCT}</TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">{cte.UFEnv}</TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">{cte.xMunIni}</TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">{cte.UFFim}</TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">{cte.xMunFim}</TableCell>
                                    <TableCell className="px-6 py-4 whitespace-nowrap">{new Date(cte.dataDoPedido).toLocaleDateString('pt-BR')}</TableCell>
                                </TableRow>
                            ))
                        ))}
                    </TableBody>
                </Table>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        </div>
    );
};

export default TransportadorasTable;