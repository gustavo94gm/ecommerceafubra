import React, { useEffect, useState } from 'react';
import { Table, TableHeader, TableRow, TableCell, TableBody } from '@/components/ui/table';
import axios from 'axios';

const TransportadorasTable = () => {
    const [faturas, setFaturas] = useState([]);

    useEffect(() => {
        const fetchFaturas = async () => {
            try {
                const response = await axios.get('/api/getFaturas');
                const faturasData = response.data;

                const faturasWithShippingCosts = await Promise.all(faturasData.map(async (fatura) => {
                    try {
                        const shippingResponse = await axios.get(`/api/intelipost/getPedidoByChave?chave=${fatura.chave}`);
                        const customerShippingCosts = shippingResponse.data?.customer_shipping_costs;
                        const valorCteTransportadora = fatura.valorCteTransportadora;
                        const diferencaValores = customerShippingCosts - (valorCteTransportadora || 0);
                        return { ...fatura, customerShippingCosts: customerShippingCosts || 'Não disponível', diferencaValores };
                    } catch (error) {
                        console.error(`Erro ao buscar custos de envio para a chave ${fatura.chave}:`, error.message);
                        return { ...fatura, customerShippingCosts: 'Erro ao buscar', diferencaValores: 'Erro ao calcular' };
                    }
                }));

                setFaturas(faturasWithShippingCosts);
            } catch (error) {
                console.error('Erro ao buscar faturas:', error.message);
            }
        };

        fetchFaturas();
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
            <Table className="min-w-full divide-y divide-gray-200">
                <TableHeader className="bg-gray-50">
                    <TableRow>
                        <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</TableCell>
                        <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Número da Fatura</TableCell>
                        <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Chave de acesso NF-e</TableCell>
                        <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor Total da fatura</TableCell>
                        <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor CTE</TableCell>
                        <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor pago pelo cliente</TableCell>
                        <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transportadora</TableCell>
                        <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Diferença entre valores pagos</TableCell>
                    </TableRow>
                </TableHeader>
                <TableBody className="bg-white divide-y divide-gray-200">
                    {faturas.map((fatura) => (
                        <TableRow key={fatura.id}>
                            <TableCell className="px-6 py-4 whitespace-nowrap">{fatura.id}</TableCell>
                            <TableCell className="px-6 py-4 whitespace-nowrap">{fatura.numeroDaFatura}</TableCell>
                            <TableCell className="px-6 py-4 whitespace-nowrap">{fatura.chave}</TableCell>
                            <TableCell className="px-6 py-4 whitespace-nowrap">{formatValue(fatura.valorTotalFatura)}</TableCell>
                            <TableCell className="px-6 py-4 whitespace-nowrap">{formatValue(fatura.valorCteTransportadora)}</TableCell>
                            <TableCell className="px-6 py-4 whitespace-nowrap">{formatValue(fatura.customerShippingCosts)}</TableCell>
                            <TableCell className="px-6 py-4 whitespace-nowrap">{fatura.transportadora.nome}</TableCell>
                            <TableCell className={`px-6 py-4 whitespace-nowrap ${getColorClass(fatura.diferencaValores)}`}>{formatValue(fatura.diferencaValores)}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
};

export default TransportadorasTable;