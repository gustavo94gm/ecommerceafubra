import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Table, TableHeader, TableRow, TableCell, TableBody } from '@/components/ui/table';
import axios from 'axios';
import useSWR from 'swr';
import { ScrollArea, ScrollBar } from './ui/scroll-area';
import { transportadoras } from './Transport';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Filter } from 'lucide-react';
import SkeletonLoader from './Skeleton';

const fetcher = url => axios.get(url).then(res => res.data);
// const fetchDiscounts = memoize(async (orderIds) => {
//     const responses = await Promise.all(orderIds.map(orderId => axios.get(`/api/vtex/getDiscontos?orderId=${orderId}`)));
//     return responses.reduce((acc, response, index) => {
//         acc[orderIds[index]] = response.data.names || '';
//         return acc;
//     }, {});
// }, { promise: true });

const TransportadorasTable = () => {
    const { data: faturas, error } = useSWR('/api/getCte', fetcher);
    const [benefitNames, setBenefitNames] = useState({});
    const [filter, setFilter] = useState(null);
    const [sortOrder, setSortOrder] = useState(null);

    // const { data: benefitData } = useSWR(
    //     faturas ? faturas.flatMap(fatura => fatura.ctes.map(cte => cte.idDoPedido)).filter(orderId => orderId && orderId.endsWith('-01')) : null,
    //     fetchDiscounts,
    //     { revalidateOnFocus: false }
    // );

    // useEffect(() => {
    //     if (benefitData) {
    //         setBenefitNames(benefitData);
    //     }
    // }, [benefitData]);

    const formatValue = useCallback((value) => {
        if (typeof value === 'number') {
            return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        }
        return value;
    }, []);

    const getColorClass = useCallback((value) => {
        if (typeof value === 'number') {
            return value < 0 ? 'text-red-500' : 'text-green-500';
        }
        return '';
    }, []);

    const calculateDifference = useCallback((valorCte, valorPagoCliente) => {
        return valorPagoCliente - valorCte;
    }, []);

    const getTransportadoraLabel = useCallback((value) => {
        const transportadora = transportadoras.find(t => t.value === value);
        return transportadora ? transportadora.label : value;
    }, []);

    const handleFilterChange = useCallback((newFilter) => {
        setFilter(newFilter);
    }, []);

    const handleSortOrderChange = useCallback((order) => {
        setSortOrder(order);
    }, []);

    const allCtes = useMemo(() => {
        if (!faturas) return [];

        let ctes = [];
        faturas.forEach(fatura => {
            fatura.ctes.forEach(cte => {
                ctes.push({ ...cte, fatura });
            });
        });

        if (filter) {
            ctes = ctes.filter(cte => {
                const difference = calculateDifference(cte.valorCteTransportadora, cte.valorPagoCliente);
                return filter === 'positive' ? difference > 0 : difference < 0;
            });
        }

        if (sortOrder) {
            ctes.sort((a, b) => {
                const differenceA = calculateDifference(a.valorCteTransportadora, a.valorPagoCliente);
                const differenceB = calculateDifference(b.valorCteTransportadora, b.valorPagoCliente);
                if (sortOrder === 'asc') {
                    return differenceA - differenceB;
                } else if (sortOrder === 'desc') {
                    return differenceB - differenceA;
                }
                return 0;
            });
        }

        return ctes;
    }, [faturas, filter, sortOrder, calculateDifference]);

    if (error) return <div>Erro ao carregar dados</div>;
    if (!faturas) return <div><SkeletonLoader /></div>;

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
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Diferença entre valores pagos
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="ghost" size="sm" className="">
                                            <Filter className="w-4 h-4" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent>
                                        <div className="p-2 flex flex-col gap-1">
                                            <Button variant="outline" onClick={() => handleFilterChange(null)}>Todos</Button>
                                            <Button variant="outline" onClick={() => handleFilterChange('positive')}>Positivos</Button>
                                            <Button variant="outline" onClick={() => handleFilterChange('negative')}>Negativos</Button>
                                            <Button variant="outline" onClick={() => handleSortOrderChange('asc')}>Menor para Maior</Button>
                                            <Button variant="outline" onClick={() => handleSortOrderChange('desc')}>Maior para Menor</Button>
                                        </div>
                                    </PopoverContent>
                                </Popover>
                            </TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transportadora</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID do pedido</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Benefícios</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Número CT-e</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">UF de Envio</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Município de Início</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">UF de Fim</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Município de Fim</TableCell>
                            <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data do Pedido</TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody className="bg-white divide-y divide-gray-200">
                        {allCtes.map((cte) => (
                            <TableRow key={cte.id}>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{cte.fatura.numeroDaFatura}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{cte.chave}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{formatValue(cte.fatura.valorTotalFatura)}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{formatValue(cte.valorCteTransportadora)}</TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{formatValue(cte.valorPagoCliente)}</TableCell>
                                <TableCell className={`px-6 py-4 whitespace-nowrap ${getColorClass(calculateDifference(cte.valorCteTransportadora, cte.valorPagoCliente))}`}>
                                    {formatValue(calculateDifference(cte.valorCteTransportadora, cte.valorPagoCliente))}
                                </TableCell>
                                <TableCell className="px-6 py-4 whitespace-nowrap">{getTransportadoraLabel(cte.fatura.transportadora.nome)}</TableCell>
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
                        ))}
                    </TableBody>
                </Table>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        </div>
    );
};

export default TransportadorasTable;