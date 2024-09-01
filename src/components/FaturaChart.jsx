'use client';
import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import axios from 'axios';
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectScrollUpButton,
    SelectScrollDownButton
} from './ui/select';
import { toast, ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { transportadoras as transportadorasList } from './Transport';
import {
    Popover,
    PopoverTrigger,
    PopoverContent,
} from './ui/popover';
import { Input } from './ui/input';

Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const FaturaChart = () => {
    const [chartData, setChartData] = useState({
        labels: [],
        datasets: [],
    });

    const [cteChartData, setCteChartData] = useState({
        labels: [],
        datasets: [],
    });

    const [transportadoras, setTransportadoras] = useState([]);
    const [selectedTransportadora, setSelectedTransportadora] = useState('');
    const [faturas, setFaturas] = useState([]);
    const [filteredFaturas, setFilteredFaturas] = useState([]);
    const [selectedFatura, setSelectedFatura] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [totaisPorMes, setTotaisPorMes] = useState({});
    const [totaisPorTransportadora, setTotaisPorTransportadora] = useState({});
    const [totalValorFaturas, setTotalValorFaturas] = useState(0);
    const [totalValorPagoClientes, setTotalValorPagoClientes] = useState(0);
    const [diferencaTotal, setDiferencaTotal] = useState(0);
    const [showDetails, setShowDetails] = useState(false);

    const fetchTransportadoras = async () => {
        try {
            const response = await axios.get('/api/getTransportadoras');
            const transportadoraNames = response.data.map(t => t.nome);
            setTransportadoras(transportadoraNames);
        } catch (error) {
            console.error('Erro ao buscar transportadoras:', error.message);
        }
    };

    const fetchFaturaData = async (transportadora = '', startDate = '', endDate = '') => {
        try {
            const response = await axios.get('/api/getFaturasDashboard', {
                params: { transportadora, startDate, endDate }
            });
            const faturas = response.data;

            if (Array.isArray(faturas) && faturas.length > 0) {
                setFaturas(faturas);
            } else {
                console.error('Dados das faturas não estão no formato esperado:', faturas);
            }
        } catch (error) {
            console.error('Erro ao buscar dados das faturas:', error.message);
        }
    };

    const calcularTotais = (faturas) => {
        const totalFaturas = faturas.reduce((acc, fatura) => acc + parseFloat(fatura.valorTotalFatura), 0);
        const totalPagoClientes = faturas.reduce((acc, fatura) => {
            return acc + fatura.ctes.reduce((cteAcc, cte) => cteAcc + parseFloat(cte.valorPagoCliente), 0);
        }, 0);
        const diferenca = totalPagoClientes - totalFaturas;

        setTotalValorFaturas(totalFaturas.toFixed(2));
        setTotalValorPagoClientes(totalPagoClientes.toFixed(2));
        setDiferencaTotal(diferenca.toFixed(2));
    };

    useEffect(() => {
        fetchTransportadoras();
    }, []);

    useEffect(() => {
        if (selectedTransportadora || startDate || endDate) {
            fetchFaturaData(selectedTransportadora, startDate, endDate);
        }
    }, [selectedTransportadora, startDate, endDate]);

    useEffect(() => {
        const filteredByTransportadora = selectedTransportadora
            ? faturas.filter(fatura => fatura.transportadora.nome === selectedTransportadora)
            : faturas;

        const filteredByDate = filteredByTransportadora.filter(fatura => {
            const faturaDate = new Date(fatura.dataFatura);
            const start = startDate ? new Date(startDate) : null;
            const end = endDate ? new Date(endDate) : null;
            return (!start || faturaDate >= start) && (!end || faturaDate <= end);
        });

        setFilteredFaturas(filteredByDate);

        const filtered = selectedFatura
            ? filteredByDate.filter(fatura => fatura.id === selectedFatura)
            : filteredByDate;

        calcularTotais(filtered);

        const labels = filtered.map(fatura => fatura.transportadora.nome);
        const faturaData = filtered.map(fatura => parseFloat(fatura.valorTotalFatura).toFixed(2));
        const cteData = filtered.flatMap(fatura => fatura.ctes ? fatura.ctes.map(cte => parseFloat(cte.valorCteTransportadora).toFixed(2)) : []);
        const valorPagoClienteData = filtered.flatMap(fatura => fatura.ctes ? fatura.ctes.map(cte => parseFloat(cte.valorPagoCliente).toFixed(2)) : []);
        const subtractedValues = filtered.flatMap(fatura => fatura.ctes ? fatura.ctes.map(cte => (parseFloat(cte.valorPagoCliente) - parseFloat(cte.valorCteTransportadora)).toFixed(2)) : []);

        setChartData({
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
        });

        setCteChartData({
            labels: filtered.flatMap(fatura => fatura.ctes ? fatura.ctes.map(cte => (
                `${cte.idDoPedido}\n(${(parseFloat(cte.valorPagoCliente) - parseFloat(cte.valorCteTransportadora)).toFixed(2)})`
            )) : []),
            datasets: [
                {
                    label: 'Valor CT-e',
                    data: cteData,
                    backgroundColor: 'rgba(92, 217, 55, 1)',
                    borderColor: 'rgba(61, 146, 35, 1)',
                    borderWidth: 1,
                },
                {
                    label: 'Valor Pago pelo Cliente',
                    data: valorPagoClienteData,
                    backgroundColor: 'rgba(81, 207, 240, 1)',
                    borderColor: 'rgba(255, 159, 64, 1)',
                    borderWidth: 1,
                },
            ],
        });

        const totaisPorMesCalculados = calcularTotaisPorMes(filteredByTransportadora);
        setTotaisPorMes(totaisPorMesCalculados);
    }, [selectedTransportadora, selectedFatura, faturas, startDate, endDate]);

    const handleTransportadoraChange = (value) => {
        setSelectedTransportadora(value === "all" ? "" : value);
        setSelectedFatura('');
        if (value === "all") {
            fetchFaturaData();
        }
    };

    const handleFaturaChange = (value) => {
        setSelectedFatura(value === "all" ? "" : value);
    };

    const handleBarClick = (event) => {
        const chartInstance = Chart.getChart(event.target);
        const points = chartInstance.getElementsAtEventForMode(event, 'nearest', { intersect: true }, false);

        if (points.length > 0) {
            const firstPoint = points[0];
            const index = firstPoint.index;
            const label = cteChartData.labels[index];
            const idDoPedido = label.split('\n')[0];

            navigator.clipboard.writeText(idDoPedido).then(() => {
                toast.success(`ID do Pedido ${idDoPedido} copiado para a área de transferência.`, {
                    position: "bottom-right",
                    autoClose: 4000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "colored",
                    transition: Slide,
                });
            }).catch(err => {
                console.error('Erro ao copiar ID:', err);
            });
        } else {
            console.error('Nenhum elemento foi clicado.');
        }
    };

    const calculateReturnPercentage = (ctes) => {
        const total = ctes.length;
        const returns = ctes.filter(cte => cte.idDoPedido === 'Devolucao').length;
        return (returns / total) * 100;
    };

    const calcularTotaisPorMes = (faturas) => {
        const totaisPorMes = {};
        const totaisPorTransportadora = {};

        faturas.forEach(fatura => {
            const mesAno = new Date(fatura.dataFatura).toLocaleDateString('pt-BR', { year: 'numeric', month: '2-digit' });
            if (!totaisPorMes[mesAno]) {
                totaisPorMes[mesAno] = {
                    totalFaturas: 0,
                    totalPagoClientes: 0,
                    diferenca: 0
                };
            }
            if (!totaisPorTransportadora[mesAno]) {
                totaisPorTransportadora[mesAno] = {};
            }
            if (!totaisPorTransportadora[mesAno][fatura.transportadora.nome]) {
                totaisPorTransportadora[mesAno][fatura.transportadora.nome] = {
                    totalFaturas: 0,
                    totalPagoClientes: 0,
                    diferenca: 0
                };
            }

            totaisPorMes[mesAno].totalFaturas += parseFloat(fatura.valorTotalFatura);
            totaisPorMes[mesAno].totalPagoClientes += fatura.ctes.reduce((cteAcc, cte) => cteAcc + parseFloat(cte.valorPagoCliente), 0);
            totaisPorMes[mesAno].diferenca = totaisPorMes[mesAno].totalPagoClientes - totaisPorMes[mesAno].totalFaturas;

            totaisPorTransportadora[mesAno][fatura.transportadora.nome].totalFaturas += parseFloat(fatura.valorTotalFatura);
            totaisPorTransportadora[mesAno][fatura.transportadora.nome].totalPagoClientes += fatura.ctes.reduce((cteAcc, cte) => cteAcc + parseFloat(cte.valorPagoCliente), 0);
            totaisPorTransportadora[mesAno][fatura.transportadora.nome].diferenca = totaisPorTransportadora[mesAno][fatura.transportadora.nome].totalPagoClientes - totaisPorTransportadora[mesAno][fatura.transportadora.nome].totalFaturas;
        });

        setTotaisPorTransportadora(totaisPorTransportadora);
        return totaisPorMes;
    };

    const toggleDetails = () => {
        setShowDetails(!showDetails);
    };

    return (
        <div>
            <title>Dashboard</title>
            <ToastContainer />
            <div className='flex items-center mx-10 mt-5'>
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
                            {transportadoras.map((nome, index) => {
                                const transportadora = transportadorasList.find(t => t.value === nome);
                                return (
                                    <SelectItem key={index} value={nome}>
                                        {transportadora ? transportadora.label : nome}
                                    </SelectItem>
                                );
                            })}
                        </SelectGroup>
                        <SelectScrollDownButton />
                    </SelectContent>
                </Select>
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
            {selectedTransportadora && (
                <div className='flex items-center mt-5 mb-10 mx-10'>
                    <h3 className='scroll-m-20 text-2xl font-semibold tracking-tight mr-4'>Filtrar por Fatura:</h3>
                    <Select onValueChange={handleFaturaChange} className='min-w-10'>
                        <SelectTrigger>
                            <SelectValue placeholder="Todas as Faturas" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectScrollUpButton />
                            <SelectGroup>
                                <SelectLabel>Faturas</SelectLabel>
                                <SelectItem value="all">Todas as Faturas</SelectItem>
                                {filteredFaturas.map((fatura, index) => (
                                    <SelectItem key={index} value={fatura.id}>{fatura.numeroDaFatura}</SelectItem>
                                ))}
                            </SelectGroup>
                            <SelectScrollDownButton />
                        </SelectContent>
                    </Select>
                </div>
            )}

            {selectedFatura && (
                <div className='mt-5 mb-10 mx-10'>
                    <h3 className='scroll-m-20 text-2xl font-semibold tracking-tight mr-4'>Detalhes da Fatura Selecionada:</h3>
                    {filteredFaturas.filter(fatura => fatura.id === selectedFatura).map(fatura => (
                        <div key={fatura.id} className='p-4 bg-white shadow-lg rounded-lg'>
                            <h4 className='text-lg font-semibold'>Fatura: {fatura.numeroDaFatura}</h4>
                            <p>Data: {new Date(fatura.dataFatura).toLocaleDateString('pt-BR')}</p>
                            <p>Transportadora: {transportadorasList.find(t => t.value === fatura.transportadora.nome)?.label || fatura.transportadora.nome}</p>
                            <p>Valor Total da Fatura: R$ {parseFloat(fatura.valorTotalFatura).toFixed(2)}</p>
                            <p>Valor Total Pago pelos Clientes: R$ {fatura.ctes.reduce((acc, cte) => acc + parseFloat(cte.valorPagoCliente), 0).toFixed(2)}</p>
                            <p>Diferença: R$ {(fatura.ctes.reduce((acc, cte) => acc + parseFloat(cte.valorPagoCliente), 0) - parseFloat(fatura.valorTotalFatura)).toFixed(2)}</p>
                        </div>
                    ))}
                </div>
            )}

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

            <Bar data={chartData} options={{ plugins: { tooltip: { bodyFont: { size: 16 }, titleFont: { size: 18 } } } }} />
            <Bar data={cteChartData} className='mt-10' onClick={handleBarClick} options={{ plugins: { tooltip: { bodyFont: { size: 16 }, titleFont: { size: 18 } } } }} />
        </div>
    )
};

export default FaturaChart;