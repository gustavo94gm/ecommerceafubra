'use client';

import React, { useEffect, useState } from 'react';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Table, TableHeader, TableRow, TableCell, TableBody } from '@/components/ui/table';
import axios from 'axios';

const FaturasResumo = () => {
    const [faturas, setFaturas] = useState([]);
    const [selectedFatura, setSelectedFatura] = useState(null);
    const [cteDetails, setCteDetails] = useState([]);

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

    const handleFaturaClick = async (fatura) => {
        setSelectedFatura(fatura);
        await fetchCteDetails(fatura.ctes);
    };

    const fetchVtexOrderDetails = async (orderId) => {
        try {
            const response = await axios.get(`/api/vtex?orderId=${orderId}`);
            const ratesAndBenefitsData = response.data.ratesAndBenefitsData;
            
            if (!ratesAndBenefitsData || !ratesAndBenefitsData.rateAndBenefitsIdentifiers) {
                console.error(`rateAndBenefitsIdentifiers não encontrado para o pedido VTEX com ID ${orderId}`);
                return 'Descontos não disponíveis';
            }
    
            return ratesAndBenefitsData.rateAndBenefitsIdentifiers.map(identifier => identifier.name).join(', ');
        } catch (error) {
            console.error(`Erro ao buscar detalhes do pedido VTEX para o ID ${orderId}:`, error.message);
            return 'Erro ao buscar descontos';
        }
    };

    const fetchCteDetails = async (ctes) => {
        const ctesWithShippingCosts = await Promise.all(ctes.map(async (cte) => {
            try {
                const shippingResponse = await axios.get(`/api/intelipost/getPedidoByChave?chave=${cte.chave}`);
                const customerShippingCosts = shippingResponse.data?.customer_shipping_costs;
                const salesOrderNumber = shippingResponse.data?.sales_order_number;
                const valorCteTransportadora = cte.valorCteTransportadora;
                const diferencaValores = customerShippingCosts - (valorCteTransportadora || 0);

                let discounts = '';
                if (salesOrderNumber && salesOrderNumber.endsWith('-01')) {
                    discounts = await fetchVtexOrderDetails(salesOrderNumber);
                }

                return {
                    ...cte,
                    customerShippingCosts: customerShippingCosts || 'Não disponível',
                    diferencaValores,
                    salesOrderNumber,
                    discounts
                };
            } catch (error) {
                console.error(`Erro ao buscar custos de envio para a chave ${cte.chave}:`, error.message);
                return {
                    ...cte,
                    customerShippingCosts: 'Erro ao buscar',
                    diferencaValores: 'Erro ao calcular',
                    salesOrderNumber: 'Erro ao buscar',
                    discounts: 'Erro ao buscar descontos'
                };
            }
        }));

        setCteDetails(ctesWithShippingCosts);
    };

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

    const calculateTotal = (key) => {
        return cteDetails.reduce((total, cte) => {
            const value = cte[key];
            return total + (typeof value === 'number' ? value : 0);
        }, 0).toFixed(2);
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
            <title>Faturas</title>
            {faturas.map((fatura) => (
                <div key={fatura.id} className="border p-4 rounded shadow">
                    <h3>Fatura número: {fatura.numeroDaFatura}</h3>
                    <h3>Transportadora: {fatura.transportadora.nome}</h3>
                    <Dialog>
                        <DialogTrigger asChild>
                            <button onClick={() => handleFaturaClick(fatura)} className="mt-2 text-blue-500 underline">
                                Ver detalhes
                            </button>
                        </DialogTrigger>
                        {selectedFatura && selectedFatura.id === fatura.id && (
                            <DialogContent className='h-[90%] w-[90%]'>
                                <DialogHeader>
                                    <DialogTitle>Detalhes da Fatura {fatura.numeroDaFatura}</DialogTitle>
                                    <DialogDescription>
                                        Informações detalhadas das CT-e's da fatura.
                                    </DialogDescription>
                                </DialogHeader>
                                <Table>
                                    <TableHeader className='bg-gray-50'>
                                        <TableRow>
                                            <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Chave de acesso NF-e</TableCell>
                                            <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Valor CT-e</TableCell>
                                            <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Valor pago pelo cliente</TableCell>
                                            <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Diferença entre valores pagos</TableCell>
                                            <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Número CT-e</TableCell>
                                            <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>UF de Envio</TableCell>
                                            <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Município Inicial</TableCell>
                                            <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>UF Final</TableCell>
                                            <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Município Final</TableCell>
                                            <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>ID do pedido</TableCell>
                                            <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Descontos</TableCell>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {cteDetails.map((cte) => (
                                            <TableRow key={cte.chave}>
                                                <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.chave}</TableCell>
                                                <TableCell className='px-6 py-4 whitespace-nowrap'>{formatValue(cte.valorCteTransportadora)}</TableCell>
                                                <TableCell className='px-6 py-4 whitespace-nowrap'>{formatValue(cte.customerShippingCosts)}</TableCell>
                                                <TableCell className={`px-6 py-4 whitespace-nowrap ${getColorClass(cte.diferencaValores)}`}>{formatValue(cte.diferencaValores)}</TableCell>
                                                <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.nCT}</TableCell>
                                                <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.UFEnv}</TableCell>
                                                <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.xMunIni}</TableCell>
                                                <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.UFFim}</TableCell>
                                                <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.xMunFim}</TableCell>
                                                <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.salesOrderNumber}</TableCell>
                                                <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.discounts}</TableCell>
                                            </TableRow>
                                        ))}
                                        <TableRow className="font-bold">
                                            <TableCell className='px-6 py-4 whitespace-nowrap'>Totais</TableCell>
                                            <TableCell className='px-6 py-4 whitespace-nowrap'>{calculateTotal('valorCteTransportadora')}</TableCell>
                                            <TableCell className='px-6 py-4 whitespace-nowrap'>{calculateTotal('customerShippingCosts')}</TableCell>
                                            <TableCell className='px-6 py-4 whitespace-nowrap'>{calculateTotal('diferencaValores')}</TableCell>
                                            <TableCell className='px-6 py-4 whitespace-nowrap'></TableCell>
                                            <TableCell className='px-6 py-4 whitespace-nowrap'></TableCell>
                                            <TableCell className='px-6 py-4 whitespace-nowrap'></TableCell>
                                            <TableCell className='px-6 py-4 whitespace-nowrap'></TableCell>
                                            <TableCell className='px-6 py-4 whitespace-nowrap'></TableCell>
                                            <TableCell className='px-6 py-4 whitespace-nowrap'></TableCell>
                                            <TableCell className='px-6 py-4 whitespace-nowrap'></TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                                <DialogFooter>
                                    <button onClick={() => setSelectedFatura(null)} className="mt-2 text-blue-500 underline">
                                        Fechar
                                    </button>
                                </DialogFooter>
                            </DialogContent>
                        )}
                    </Dialog>
                </div>
            ))}
        </div>
    );
};

export default FaturasResumo;