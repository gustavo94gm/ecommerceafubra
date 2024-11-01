"use client"
import React, { useEffect, useState, useCallback } from 'react';
import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell,
    TableCaption
} from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { transportadoras as transportadorasList } from '@/app/listaCtes/Transport';

export default function Tabela() {
    const [faturas, setFaturas] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchFaturas = async () => {
            try {
                const response = await fetch('/api/getFaturasPagamentos');
                const data = await response.json();
                if (response.ok) {
                    setFaturas(data);
                } else {
                    setError(data.error);
                }
            } catch (error) {
                setError('Erro ao buscar faturas');
            }
        };

        fetchFaturas();
    }, []);

    const getTransportadoraLabel = useCallback((value) => {
        const transportadora = transportadorasList.find(t => t.value === value);
        return transportadora ? transportadora.label : value;
    }, []);

    const formatValue = useCallback((value) => {
        if (typeof value === 'number') {
            return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        }
        return value;
    }, []);

    const handleCheckboxChange = async (id, checked) => {
        try {
            const response = await fetch('/api/postFaturaEnviada', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ id, enviada: checked })
            });

            if (response.ok) {
                setFaturas(prevFaturas => prevFaturas.map(fatura =>
                    fatura.id === id ? { ...fatura, enviada: checked } : fatura
                ));
            } else {
                const data = await response.json();
                setError(data.error);
            }
        } catch (error) {
            setError('Erro ao atualizar a fatura');
        }
    };

    const calculateTagValue = (fatura, tag) => {
        if (!fatura.ctes) return 0;
        return fatura.ctes
            .filter(cte => cte.tags && cte.tags.toLowerCase().includes(tag.toLowerCase()))
            .reduce((sum, cte) => sum + cte.valorCteTransportadora, 0);
    };

    const calculatePerdaGanho = (fatura) => {
        if (!fatura.ctes) return 0;
        const totalPagoClientes = fatura.ctes.reduce((sum, cte) => sum + (cte.valorPagoCliente || 0), 0);
        return totalPagoClientes - fatura.valorTotalFatura;
    };

    return (
        <div className='p-20 overflow-auto'>
            <p className='mb-10'>* : Em desenvolvimento</p>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Transportadora</TableHead>
                        <TableHead>Número da Fatura</TableHead>
                        <TableHead>Valor da Fatura</TableHead>
                        <TableHead>Data de Vencimento</TableHead>
                        <TableHead>Fatura enviada ao financeiro?</TableHead>
                        <TableHead>Devoluções</TableHead>
                        <TableHead>Frete Grátis</TableHead>
                        <TableHead>Remessa</TableHead>
                        <TableHead>Perda/Ganho</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {error && (
                        <TableRow>
                            <TableCell colSpan="9" className="text-center text-red-500">
                                {error}
                            </TableCell>
                        </TableRow>
                    )}
                    {faturas.map((fatura) => (
                        <TableRow key={fatura.id}>
                            <TableCell>{getTransportadoraLabel(fatura.transportadora.nome)}</TableCell>
                            <TableCell>{fatura.numeroDaFatura}</TableCell>
                            <TableCell>{formatValue(fatura.valorTotalFatura)}</TableCell>
                            <TableCell>{new Date(fatura.dataFatura).toLocaleDateString('pt-BR')}</TableCell>
                            <TableCell>
                                <Checkbox
                                    checked={fatura.enviada || false}
                                    onCheckedChange={(checked) => handleCheckboxChange(fatura.id, checked)}
                                />
                            </TableCell>
                            <TableCell>{formatValue(calculateTagValue(fatura, 'Devolução'))}</TableCell>
                            <TableCell>{formatValue(calculateTagValue(fatura, 'Frete Grátis'))}</TableCell>
                            <TableCell>{formatValue(calculateTagValue(fatura, 'Remessa'))}</TableCell>
                            <TableCell className={calculatePerdaGanho(fatura) < 0 ? 'text-red-500' : 'text-green-500'}>
                                {formatValue(calculatePerdaGanho(fatura))}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}