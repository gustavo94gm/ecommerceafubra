'use client'
import React, { useEffect, useState, useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { useFaturaData } from '@/app/hooks/useFaturaData';
import ResumoPorMes from './ResumoPorMes';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollUpButton, SelectScrollDownButton } from '../../components/ui/select';
import { Input } from '../../components/ui/input';
import { toast, ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { transportadoras as transportadorasList } from '../../components/Transport';
import { calculateDifference } from '@/utils/filterUtils';

Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const FaturaChart = () => {
    const [selectedTransportadora, setSelectedTransportadora] = useState('');
    const [selectedFatura, setSelectedFatura] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const { faturas, totaisPorMes, totaisPorTransportadora, resumoPorPeriodo, faturasFiltradas } = useFaturaData(selectedTransportadora, startDate, endDate);

    useEffect(() => {
        setSelectedFatura('all');
    }, [selectedTransportadora]);

    const filteredFaturas = useMemo(() => {
        let filtered = faturas;

        if (selectedTransportadora) {
            filtered = filtered.filter(fatura => fatura.transportadora.nome === selectedTransportadora);
        }

        if (selectedFatura !== 'all') {
            filtered = filtered.filter(fatura => fatura.id === selectedFatura);
        }

        if (startDate && endDate) {
            filtered = filtered.filter(fatura => {
                const dataFatura = new Date(fatura.dataFatura);
                return dataFatura >= new Date(startDate) && dataFatura <= new Date(endDate);
            });
        }

        return filtered;
    }, [faturas, selectedTransportadora, selectedFatura, startDate, endDate]);

    useEffect(() => {
    }, [filteredFaturas]);

    const faturaChartData = useMemo(() => {
        const labels = filteredFaturas.map(fatura => fatura.numeroDaFatura);
        const faturaData = filteredFaturas.map(fatura => parseFloat(fatura.valorTotalFatura).toFixed(2));
        return {
            labels,
            datasets: [
                {
                    label: 'Valor Total da Fatura',
                    data: faturaData,
                    backgroundColor: 'rgba(75, 192, 192, 0.6)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 1,
                },
            ],
        };
    }, [filteredFaturas]);

    const cteChartData = useMemo(() => {
        const labels = filteredFaturas.flatMap(fatura => fatura.ctes.map(cte => cte.idDoPedido));
        const valorPagoClienteData = filteredFaturas.flatMap(fatura => fatura.ctes.map(cte => parseFloat(cte.valorPagoCliente).toFixed(2)));
        const valorCteTransportadoraData = filteredFaturas.flatMap(fatura => fatura.ctes.map(cte => parseFloat(cte.valorCteTransportadora).toFixed(2)));
        const idDoPedidoData = filteredFaturas.flatMap(fatura => fatura.ctes.map(cte => cte.idDoPedido));
        const diferencaData = filteredFaturas.flatMap(fatura => fatura.ctes.map(cte => calculateDifference(cte.valorCteTransportadora, cte.valorPagoCliente).toFixed(2)));

        return {
            labels,
            datasets: [
                {
                    label: 'Valor Pago Cliente',
                    data: valorPagoClienteData,
                    backgroundColor: 'rgba(153, 102, 255, 0.6)',
                    borderColor: 'rgba(153, 102, 255, 1)',
                    borderWidth: 1,
                },
                {
                    label: 'Valor Cobrado Transportadora',
                    data: valorCteTransportadoraData,
                    backgroundColor: 'rgba(255, 159, 64, 0.6)',
                    borderColor: 'rgba(255, 159, 64, 1)',
                    borderWidth: 1,
                },
                {
                    label: 'Diferença (Transportadora - Cliente)',
                    data: diferencaData,
                    backgroundColor: 'rgba(54, 162, 235, 0.6)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1,
                },
            ],
            idDoPedidoData,
        };
    }, [filteredFaturas]);

    const handleTransportadoraChange = (value) => {
        setSelectedTransportadora(value === "all" ? "" : value);
    };

    const handleFaturaChange = (value) => {
        setSelectedFatura(value === "all" ? "" : value);
    };

    const handleBarClick = (event, elements) => {
        if (elements.length > 0) {
            const index = elements[0].index;
            const idDoPedido = cteChartData.idDoPedidoData[index];
            navigator.clipboard.writeText(idDoPedido).then(() => {
                toast.success(`ID do Pedido copiado: ${idDoPedido}`, {
                    position: "bottom-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "colored",
                    transition: Slide,
                });
            });
        }
    };

    const selectedFaturaDetails = useMemo(() => {
        if (selectedFatura === 'all') return null;
        const fatura = faturas.find(f => f.id === selectedFatura);
        if (!fatura) return null;

        const valorTotalFatura = parseFloat(fatura.valorTotalFatura).toFixed(2);
        const valorTotalPagoClientes = fatura.ctes.reduce((acc, cte) => acc + parseFloat(cte.valorPagoCliente), 0).toFixed(2);
        const diferenca = (valorTotalPagoClientes - valorTotalFatura).toFixed(2);

        return {
            numeroDaFatura: fatura.numeroDaFatura,
            valorTotalFatura,
            valorTotalPagoClientes,
            diferenca,
        };
    }, [selectedFatura, faturas]);

    return (
        <div>
            <title>Dashboard</title>
            <ToastContainer />
            <div className='flex flex-col mx-10 mt-5'>
                <h2 className='scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0 mr-4'>Filtrar por Transportadora:</h2>
                <Select onValueChange={handleTransportadoraChange}>
                    <SelectTrigger>
                        <SelectValue placeholder="Selecione uma Transportadora" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectScrollUpButton />
                        <SelectGroup>
                            <SelectLabel>Transportadoras</SelectLabel>
                            <SelectItem value="all">Todas as Transportadoras</SelectItem>
                            {transportadorasList.map(transportadora => (
                                <SelectItem key={transportadora.value} value={transportadora.value}>
                                    {transportadora.label}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                        <SelectScrollDownButton />
                    </SelectContent>
                </Select>
                {selectedTransportadora && (
                    <>
                        <h3 className='scroll-m-20 mt-5 text-2xl font-semibold tracking-tight mr-4'>Filtrar por Fatura:</h3>
                        <Select onValueChange={handleFaturaChange} className='w-10'>
                            <SelectTrigger>
                                <SelectValue placeholder="Todas as Faturas" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectScrollUpButton />
                                <SelectGroup>
                                    <SelectLabel>Faturas</SelectLabel>
                                    <SelectItem value="all">Todas as Faturas</SelectItem>
                                    {faturas.map((fatura, index) => (
                                        <SelectItem key={index} value={fatura.id}>{fatura.numeroDaFatura}</SelectItem>
                                    ))}
                                </SelectGroup>
                                <SelectScrollDownButton />
                            </SelectContent>
                        </Select>
                    </>
                )}
                {selectedFaturaDetails && (
                    <div className='mt-5 p-4 border w-1/2 rounded-lg shadow-md'>
                        <h3 className='text-xl font-semibold'>Resumo da Fatura Selecionada</h3>
                        <p>Fatura selecionada: {selectedFaturaDetails.numeroDaFatura}</p>
                        <p>Valor total da fatura: R$ {selectedFaturaDetails.valorTotalFatura}</p>
                        <p>Valor total pago pelos clientes: R$ {selectedFaturaDetails.valorTotalPagoClientes}</p>
                        <p>Diferença de valores: R$ {selectedFaturaDetails.diferenca}</p>
                    </div>
                )}
            </div>
            <div className='flex gap-2 flex-col mx-10 mt-5'>
                <h3 className='scroll-m-20 text-2xl font-semibold tracking-tight mr-4'>Filtrar por Período:</h3>
                <h4 className='scroll-m-20 text-lg font-semibold tracking-tight mr-4'>Data Inicial:</h4>
                <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className='w-1/3'
                />
                <h4 className='scroll-m-20 text-lg font-semibold tracking-tight mr-4'>Data Final:</h4>
                <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className='w-1/3'
                />
            </div>
            {resumoPorPeriodo && (
                <div className='ml-10 mt-5 p-4 border w-1/2 rounded-lg shadow-md'>
                    <h3 className='text-xl font-semibold'>Resumo das Faturas no Período Selecionado ({new Date(startDate).toLocaleDateString(undefined, { timeZone: 'UTC' })} - {new Date(endDate).toLocaleDateString(undefined, { timeZone: 'UTC' })})</h3>
                    {Object.keys(resumoPorPeriodo.totaisPorTransportadora).map(transportadora => {
                        const transportadoraLabel = transportadorasList.find(t => t.value === transportadora)?.label || transportadora;
                        return (
                            <p key={transportadora}>{transportadoraLabel}: R$ {resumoPorPeriodo.totaisPorTransportadora[transportadora].totalFaturas.toFixed(2)}</p>
                        );
                    })}
                    <p className='mt-5'>Valor total das faturas: R$ {resumoPorPeriodo.totalFaturas}</p>
                    <p>Valor total pago pelos clientes: R$ {resumoPorPeriodo.totalPagoClientes}</p>
                    <p>Diferença de valores: R$ {resumoPorPeriodo.diferenca}</p>
                </div>
            )}
            <ResumoPorMes totaisPorMes={totaisPorMes} totaisPorTransportadora={totaisPorTransportadora} transportadorasList={transportadorasList} />
            <div className='mx-10 mt-5'>
                <h3 className='scroll-m-20 text-2xl font-semibold tracking-tight mr-4'>Gráfico de Faturas</h3>
                <Bar data={faturaChartData} options={{ plugins: { tooltip: { bodyFont: { size: 16 }, titleFont: { size: 18 } } } }} />
            </div>
            <div className='mx-10 mt-5'>
                <h3 className='scroll-m-20 text-2xl font-semibold tracking-tight mr-4'>Gráfico de CT-es</h3>
                <Bar
                    data={cteChartData}
                    options={{
                        plugins: {
                            tooltip: {
                                bodyFont: { size: 16 },
                                titleFont: { size: 18 },
                            }
                        },
                        onClick: handleBarClick
                    }}
                />
            </div>
        </div>
    );
};

export default FaturaChart;