import { useState, useEffect } from 'react';
import axios from 'axios';

export const useFaturaData = (transportadora, startDate, endDate) => {
    const [faturas, setFaturas] = useState([]);
    const [totaisPorMes, setTotaisPorMes] = useState({});
    const [totaisPorTransportadora, setTotaisPorTransportadora] = useState({});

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

    return { faturas, totaisPorMes, totaisPorTransportadora };
};