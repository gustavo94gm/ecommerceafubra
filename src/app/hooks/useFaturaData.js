import { useState, useEffect } from 'react';
import axios from 'axios';

export const useFaturaData = (transportadora, startDate, endDate) => {
    const [faturas, setFaturas] = useState([]);
    const [totaisPorMes, setTotaisPorMes] = useState({});
    const [totaisPorTransportadora, setTotaisPorTransportadora] = useState({});
    const [resumoPorPeriodo, setResumoPorPeriodo] = useState(null);
    const [faturasFiltradas, setFaturasFiltradas] = useState([]);

    useEffect(() => {
        const fetchFaturaData = async () => {
            try {
                const response = await axios.get('/api/getFaturasDashboard', {
                    params: { transportadora, startDate, endDate }
                });
                const faturas = response.data;
                setFaturas(faturas);
                calcularTotais(faturas);
            } catch (error) {
                console.error('Erro ao buscar dados das faturas:', error.message);
            }
        };
    
        fetchFaturaData();
    }, [transportadora, startDate, endDate]);

    useEffect(() => {
        if (startDate && endDate) {
            calcularResumoPorPeriodo(faturas, startDate, endDate);
        }
    }, [faturas, startDate, endDate]);

    const calcularTotais = (faturas) => {
        const totaisPorMesCalculados = {};
        const totaisPorTransportadoraCalculados = {};

        faturas.forEach(fatura => {
            const mesAno = new Date(fatura.dataFatura).toLocaleDateString('pt-BR', { year: 'numeric', month: '2-digit' });
            if (!totaisPorMesCalculados[mesAno]) {
                totaisPorMesCalculados[mesAno] = {
                    totalFaturas: 0,
                    totalPagoClientes: 0,
                    diferenca: 0
                };
            }
            if (!totaisPorTransportadoraCalculados[mesAno]) {
                totaisPorTransportadoraCalculados[mesAno] = {};
            }
            if (!totaisPorTransportadoraCalculados[mesAno][fatura.transportadora.nome]) {
                totaisPorTransportadoraCalculados[mesAno][fatura.transportadora.nome] = {
                    totalFaturas: 0,
                    totalPagoClientes: 0,
                    diferenca: 0
                };
            }

            totaisPorMesCalculados[mesAno].totalFaturas += parseFloat(fatura.valorTotalFatura);
            totaisPorMesCalculados[mesAno].totalPagoClientes += fatura.ctes.reduce((cteAcc, cte) => cteAcc + parseFloat(cte.valorPagoCliente), 0);
            totaisPorMesCalculados[mesAno].diferenca = totaisPorMesCalculados[mesAno].totalPagoClientes - totaisPorMesCalculados[mesAno].totalFaturas;

            totaisPorTransportadoraCalculados[mesAno][fatura.transportadora.nome].totalFaturas += parseFloat(fatura.valorTotalFatura);
            totaisPorTransportadoraCalculados[mesAno][fatura.transportadora.nome].totalPagoClientes += fatura.ctes.reduce((cteAcc, cte) => cteAcc + parseFloat(cte.valorPagoCliente), 0);
            totaisPorTransportadoraCalculados[mesAno][fatura.transportadora.nome].diferenca = totaisPorTransportadoraCalculados[mesAno][fatura.transportadora.nome].totalPagoClientes - totaisPorTransportadoraCalculados[mesAno][fatura.transportadora.nome].totalFaturas;
        });

        setTotaisPorMes(totaisPorMesCalculados);
        setTotaisPorTransportadora(totaisPorTransportadoraCalculados);
    };

    const calcularResumoPorPeriodo = (faturas, startDate, endDate) => {
        const faturasNoPeriodo = faturas.filter(fatura => {
            const dataFatura = new Date(fatura.dataFatura);
            return dataFatura >= new Date(startDate) && dataFatura <= new Date(endDate);
        });

        setFaturasFiltradas(faturasNoPeriodo);

        const totaisPorTransportadora = faturasNoPeriodo.reduce((acc, fatura) => {
            const transportadora = fatura.transportadora.nome;
            if (!acc[transportadora]) {
                acc[transportadora] = {
                    totalFaturas: 0,
                    totalPagoClientes: 0,
                };
            }
            acc[transportadora].totalFaturas += parseFloat(fatura.valorTotalFatura);
            acc[transportadora].totalPagoClientes += fatura.ctes.reduce((acc, cte) => acc + parseFloat(cte.valorPagoCliente), 0);
            return acc;
        }, {});

        const totalFaturas = faturasNoPeriodo.reduce((acc, fatura) => acc + parseFloat(fatura.valorTotalFatura), 0).toFixed(2);
        const totalPagoClientes = faturasNoPeriodo.reduce((acc, fatura) => acc + fatura.ctes.reduce((acc, cte) => acc + parseFloat(cte.valorPagoCliente), 0), 0).toFixed(2);
        const diferenca = (totalPagoClientes - totalFaturas).toFixed(2);

        setResumoPorPeriodo({
            totaisPorTransportadora,
            totalFaturas,
            totalPagoClientes,
            diferenca,
        });
    };

    return { faturas, totaisPorMes, totaisPorTransportadora, resumoPorPeriodo, faturasFiltradas };
};