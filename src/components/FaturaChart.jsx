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
    SelectSeparator,
    SelectScrollUpButton,
    SelectScrollDownButton
} from './ui/select';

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

    useEffect(() => {
        const fetchFaturaData = async () => {
            try {
                const response = await axios.get('/api/getFaturasDashboard');
                const faturas = response.data;

                if (Array.isArray(faturas) && faturas.length > 0) {
                    const transportadoraNames = [...new Set(faturas.map(fatura => fatura.transportadora.nome))];
                    setTransportadoras(transportadoraNames);

                    const filteredFaturas = selectedTransportadora
                        ? faturas.filter(fatura => fatura.transportadora.nome === selectedTransportadora)
                        : faturas;

                    const labels = filteredFaturas.map(fatura => fatura.transportadora.nome);
                    const faturaData = filteredFaturas.map(fatura => fatura.valorTotalFatura);
                    const cteData = filteredFaturas.flatMap(fatura => fatura.ctes ? fatura.ctes.map(cte => cte.valorCteTransportadora) : []);
                    const valorPagoClienteData = filteredFaturas.flatMap(fatura => fatura.ctes ? fatura.ctes.map(cte => cte.valorPagoCliente) : []);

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
                        labels: filteredFaturas.flatMap(fatura => fatura.ctes ? fatura.ctes.map(cte => cte.idDoPedido) : []),
                        datasets: [
                            {
                                label: 'Valor CT-e',
                                data: cteData,
                                backgroundColor: 'rgba(153, 102, 255, 0.6)',
                                borderColor: 'rgba(153, 102, 255, 1)',
                                borderWidth: 1,
                            },
                            {
                                label: 'Valor Pago pelo Cliente',
                                data: valorPagoClienteData,
                                backgroundColor: 'rgba(255, 159, 64, 0.6)',
                                borderColor: 'rgba(255, 159, 64, 1)',
                                borderWidth: 1,
                            },
                        ],
                    });
                } else {
                    console.error('Dados das faturas não estão no formato esperado:', faturas);
                }
            } catch (error) {
                console.error('Erro ao buscar dados das faturas:', error.message);
            }
        };

        fetchFaturaData();
    }, [selectedTransportadora]);

    const handleTransportadoraChange = (value) => {
        setSelectedTransportadora(value === "all" ? "" : value);
    };

    return (
        <div>
            <label>Filtrar por Transportadora:</label>
            <Select onValueChange={handleTransportadoraChange} className='min-w-10'>
                <SelectTrigger>
                    <SelectValue placeholder="Todas as Transportadoras" />
                </SelectTrigger>
                <SelectContent>
                    <SelectScrollUpButton />
                    <SelectGroup>
                        <SelectLabel>Transportadoras</SelectLabel>
                        <SelectItem value="all">Todas as Transportadoras</SelectItem>
                        {transportadoras.map((nome, index) => (
                            <SelectItem key={index} value={nome}>{nome}</SelectItem>
                        ))}
                    </SelectGroup>
                    <SelectScrollDownButton />
                </SelectContent>
            </Select>
            <Bar data={chartData} />
            <Bar data={cteChartData} className='mt-10' />
        </div>
    );
};

export default FaturaChart;