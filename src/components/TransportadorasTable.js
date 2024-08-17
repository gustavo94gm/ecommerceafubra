import React, { useEffect, useState } from 'react';
import { Table, TableHeader, TableRow, TableCell, TableBody } from '@/components/ui/table';
import axios from 'axios';
import { ScrollArea, ScrollBar } from './ui/scroll-area';

const TransportadorasTable = () => {
    const [ctes, setCtes] = useState([]);

    useEffect(() => {
        const fetchCtes = async () => {
            try {
                const response = await axios.get('/api/getFaturas');
                const ctesData = response.data;

                const ctesWithShippingCosts = await Promise.all(ctesData.map(async (cte) => {
                    try {
                        const shippingResponse = await axios.get(`/api/intelipost/getPedidoByChave?chave=${cte.chave}`);
                        const customerShippingCosts = shippingResponse.data?.customer_shipping_costs;
                        const salesOrderNumber = shippingResponse.data?.sales_order_number;
                        const valorCteTransportadora = cte.valorCteTransportadora;
                        const diferencaValores = customerShippingCosts - (valorCteTransportadora || 0);
                        return {
                            ...cte,
                            customerShippingCosts: customerShippingCosts || 'Não disponível',
                            diferencaValores,
                            salesOrderNumber,
                            transportadora: cte.fatura.transportadora.nome,
                            numeroDaFatura: cte.fatura.numeroDaFatura,
                            valorTotalFatura: cte.fatura.valorTotalFatura
                        };
                    } catch (error) {
                        console.error(`Erro ao buscar custos de envio para a chave ${cte.chave}:`, error.message);
                        return {
                            ...cte,
                            customerShippingCosts: 'Erro ao buscar',
                            diferencaValores: 'Erro ao calcular',
                            salesOrderNumber: 'Erro ao buscar',
                            transportadora: 'Erro ao buscar',
                            numeroDaFatura: 'Erro ao buscar',
                            valorTotalFatura: 'Erro ao buscar'
                        };
                    }
                }));

                setCtes(ctesWithShippingCosts);
            } catch (error) {
                console.error('Erro ao buscar CTEs:', error.message);
            }
        };

        fetchCtes();
    }, []);

    const formatValue = (value) => {
        if (typeof value === 'number') {
            return value.toFixed(2);
        }
        return value;
    };

    const getColorClass = (value) => {
        if (typeof value === 'number') {
            return value < 0 ? 'text-red-500' : 'text-green-500';
        }
        return '';
    };

    return (
        <div className="overflow-x-auto p-10">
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
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Número CT-e</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">UF de envio</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Município Inicial</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">UF Final</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Município Final</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data do pedido</TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="bg-white divide-y divide-gray-200">
                        {ctes.map((cte) => (
                            <TableRow key={cte.id}>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{cte.numeroDaFatura}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{cte.chave}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{formatValue(cte.valorTotalFatura)}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{formatValue(cte.valorCteTransportadora)}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{formatValue(cte.customerShippingCosts)}</TableCell>
                                <TableCell className={`px-6 py-4 whitespace-nowrap ${getColorClass(cte.diferencaValores)}`}>{formatValue(cte.diferencaValores)}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{cte.transportadora}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{cte.salesOrderNumber}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{cte.nCT}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{cte.UFEnv}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{cte.xMunIni}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{cte.UFFim}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{cte.xMunFim}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        </div>
    );
};

export default TransportadorasTable;