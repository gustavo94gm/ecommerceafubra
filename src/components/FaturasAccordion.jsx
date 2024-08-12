'use client';
import React, { useEffect, useState } from 'react';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Table, TableHeader, TableRow, TableCell, TableBody } from '@/components/ui/table';
import axios from 'axios';

const FaturasAccordion = () => {
    const [faturas, setFaturas] = useState([]);
    const [selectedFatura, setSelectedFatura] = useState(null);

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

    const handleFaturaClick = (fatura) => {
        setSelectedFatura(fatura);
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
            <title>Faturas</title>
            {faturas.map((fatura) => (
                <div key={fatura.id} className="border p-4 rounded shadow">
                    <h3>Fatura número: {fatura.numeroDaFatura}</h3>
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
                                    <TableHeader>
                                        <TableRow>
                                            <TableCell>Chave de acesso NF-e</TableCell>
                                            <TableCell>Valor CT-e</TableCell>
                                            <TableCell>Número CT-e</TableCell>
                                            <TableCell>UF de Envio</TableCell>
                                            <TableCell>Município Inicial</TableCell>
                                            <TableCell>UF Final</TableCell>
                                            <TableCell>Município Final</TableCell>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {fatura.ctes.map((cte) => (
                                            <TableRow key={cte.chave}>
                                                <TableCell>{cte.chave}</TableCell>
                                                <TableCell>{cte.valorCteTransportadora}</TableCell>
                                                <TableCell>{cte.nCT}</TableCell>
                                                <TableCell>{cte.UFEnv}</TableCell>
                                                <TableCell>{cte.xMunIni}</TableCell>
                                                <TableCell>{cte.UFFim}</TableCell>
                                                <TableCell>{cte.xMunFim}</TableCell>
                                            </TableRow>
                                        ))}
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

export default FaturasAccordion;