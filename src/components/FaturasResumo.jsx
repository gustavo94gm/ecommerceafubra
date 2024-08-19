'use client';

import React, { useEffect, useState } from 'react';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Table, TableHeader, TableRow, TableCell, TableBody } from '@/components/ui/table';
import axios from 'axios';
import { ScrollArea, ScrollBar } from './ui/scroll-area';
import { Pencil } from 'lucide-react';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { toast, ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const FaturasResumo = () => {
    const [faturas, setFaturas] = useState([]);
    const [selectedFatura, setSelectedFatura] = useState(null);
    const [cteDetails, setCteDetails] = useState([]);
    const [benefitNames, setBenefitNames] = useState({});
    const [formData, setFormData] = useState({
        valorPagoCliente: '',
    });
    const [cteId, setCteId] = useState(null);

    useEffect(() => {
        const fetchFaturas = async () => {
            try {
                const response = await axios.get('/api/getCte');
                console.log('Faturas buscadas:', response.data);
                setFaturas(response.data);
            } catch (error) {
                console.error('Erro ao buscar faturas:', error.message);
            }
        };

        fetchFaturas();
    }, []);

    console.log('Ct-e que esta sendo editado:', cteId);

    const handleEditClick = (cte) => {
        setCteId(cte.id);
        setFormData({
            valorPagoCliente: cte.valorPagoCliente,
        });
    };

    const handleFaturaClick = (cte) => {
        console.log('Fatura selecionada:', cte);
        setSelectedFatura(cte);
        setFormData({
            valorPagoCliente: cte.valorPagoCliente,
        });
        setCteDetails(cte.ctes || []);
    };

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [id]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { valorPagoCliente } = formData;

            console.log('Atualizando para:', { cteId, valorPagoCliente });

            const response = await axios.put(`/api/updateCte`, {
                id: cteId,
                valorPagoCliente: parseFloat(valorPagoCliente)
            });

            if (response.status === 200) {
                toast.success('Valores do CT-e atualizados com sucesso', {
                    position: "bottom-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "colored",
                    transition: Slide,
                });
                console.log('CT-e atualizado:', response.data);
                setFaturas(prevFaturas => prevFaturas.map(fatura => {
                    if (fatura.id === selectedFatura.id) {
                        return {
                            ...fatura,
                            ctes: fatura.ctes.map(cte => {
                                if (cte.id === cteId) {
                                    return {
                                        ...cte,
                                        valorPagoCliente: parseFloat(valorPagoCliente)
                                    };
                                }
                                return cte;
                            })
                        };
                    }
                    return fatura;
                }));
            }
        } catch (error) {
            console.error('Erro ao atualizar CT-e no front:', error.message);
        }
    };

    useEffect(() => {
        const fetchBenefitNames = async (orderId) => {
            if (!orderId.endsWith('-01')) {
                return;
            }

            try {
                const response = await axios.get(`/api/vtex/getDiscontos?orderId=${orderId}`);
                setBenefitNames(prev => ({ ...prev, [orderId]: response.data.names || '' }));
            } catch (error) {
                console.error('Erro ao buscar benefícios:', error.message);
                setBenefitNames(prev => ({ ...prev, [orderId]: '' }));
            }
        };

        faturas.forEach(fatura => {
            fatura.ctes.forEach(cte => {
                fetchBenefitNames(cte.idDoPedido);
            });
        });
    }, [faturas]);

    const formatValue = (value) => {
        if (typeof value === 'number') {
            return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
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

    const calculateDifference = (valorCte, valorPagoCliente) => {
        return (valorPagoCliente - valorCte).toFixed(2);
    };

    const calculateTotalDifference = () => {
        return cteDetails.reduce((total, cte) => {
            const difference = calculateDifference(cte.valorCteTransportadora, cte.valorPagoCliente);
            return total + parseFloat(difference);
        }, 0).toFixed(2);
    };

    console.log('Input do valor pago pelo cliente:', formData.valorPagoCliente);

    return (
        <>
            <ToastContainer />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
                <title>Faturas</title>
                {faturas.map((fatura) => (
                    <div key={fatura.id} className="border p-4 rounded shadow">
                        <p className="leading-7">Fatura número: {fatura.numeroDaFatura}</p>
                        <p className="leading-7">Transportadora: {fatura.transportadora.nome}</p>
                        <p className="leading-7">Valor total da fatura: {fatura.valorTotalFatura}</p>
                        <p className="leading-7">Data da fatura: {new Date(fatura.dataFatura).toLocaleDateString('pt-BR')}</p>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button onClick={() => handleFaturaClick(fatura)} className="mt-2">
                                    <p className='leading-7'>Ver detalhes</p>
                                </Button>
                            </DialogTrigger>
                            {selectedFatura && selectedFatura.id === fatura.id && (
                                <DialogContent className='h-[90%] w-[90%]'>
                                    <DialogTitle>Detalhes da Fatura {fatura.numeroDaFatura}</DialogTitle>
                                    <DialogDescription>
                                        Informações detalhadas das CT-es da fatura.
                                    </DialogDescription>
                                    <ScrollArea className='w-full rounded-md border'>
                                        <Table>
                                            <TableHeader className='bg-gray-50'>
                                                <TableRow>
                                                    <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Chave de acesso NF-e</TableCell>
                                                    <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Valor CT-e</TableCell>
                                                    <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Valor pago pelo cliente</TableCell>
                                                    <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Diferença entre valores pagos</TableCell>
                                                    <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Número CT-e</TableCell>
                                                    <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>ID do pedido</TableCell>
                                                    <TableCell className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descontos</TableCell>
                                                    <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>UF de Envio</TableCell>
                                                    <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Município Inicial</TableCell>
                                                    <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>UF Final</TableCell>
                                                    <TableCell className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>Município Final</TableCell>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {cteDetails.map((cte) => (
                                                    <TableRow key={cte.id}>
                                                        <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.chave}</TableCell>
                                                        <TableCell className='px-6 py-4 whitespace-nowrap'>{formatValue(cte.valorCteTransportadora)}</TableCell>
                                                        <TableCell className='px-6 py-4 whitespace-nowrap'>{formatValue(cte.valorPagoCliente)}</TableCell>
                                                        <TableCell className={`px-6 py-4 whitespace-nowrap ${getColorClass(parseFloat(calculateDifference(cte.valorCteTransportadora, cte.valorPagoCliente)))}`}>
                                                            {calculateDifference(cte.valorCteTransportadora, cte.valorPagoCliente)}
                                                        </TableCell>
                                                        <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.nCT}</TableCell>
                                                        <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.idDoPedido}</TableCell>
                                                        <TableCell className="px-6 py-4 whitespace-nowrap">
                                                            {benefitNames[cte.idDoPedido] || ''}
                                                        </TableCell>
                                                        <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.UFEnv}</TableCell>
                                                        <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.xMunIni}</TableCell>
                                                        <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.UFFim}</TableCell>
                                                        <TableCell className='px-6 py-4 whitespace-nowrap'>{cte.xMunFim}</TableCell>
                                                        <TableCell className='px-6 py-4 whitespace-nowrap'>
                                                            <Popover>
                                                                <PopoverTrigger asChild>
                                                                    <button onClick={() => handleEditClick(cte)} className="mt-2 text-blue-500 underline">
                                                                        <Pencil className='text-green-700' />
                                                                    </button>
                                                                </PopoverTrigger>
                                                                {selectedFatura && selectedFatura.id === fatura.id && cteId === cte.id && (
                                                                    <PopoverContent className='p-4'>
                                                                        <h4 className="text-lg font-semibold">Editar informações do Pedido</h4>
                                                                        <form onSubmit={handleSubmit} className='mt-3'>
                                                                            <div className="mb-4">
                                                                                <Label htmlFor="valorPagoCliente">Valor pago pelo cliente</Label>
                                                                                <Input id="valorPagoCliente" value={formData.valorPagoCliente || ''} onChange={handleInputChange} />
                                                                            </div>
                                                                            <Button type="submit" className="btn btn-primary">Salvar</Button>
                                                                        </form>
                                                                    </PopoverContent>
                                                                )}
                                                            </Popover>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                                <TableRow className="font-bold">
                                                    <TableCell className='px-6 py-4 whitespace-nowrap'>Totais</TableCell>
                                                    <TableCell className='px-6 py-4 whitespace-nowrap'>{calculateTotal('valorCteTransportadora')}</TableCell>
                                                    <TableCell className='px-6 py-4 whitespace-nowrap'>{calculateTotal('valorPagoCliente')}</TableCell>
                                                    <TableCell className={`px-6 py-4 whitespace-nowrap ${getColorClass(parseFloat(calculateTotalDifference()))}`}>
                                                        {calculateTotalDifference()}
                                                    </TableCell>
                                                    <TableCell className='px-6 py-4 whitespace-nowrap'></TableCell>
                                                    <TableCell className='px-6 py-4 whitespace-nowrap'></TableCell>
                                                    <TableCell className='px-6 py-4 whitespace-nowrap'></TableCell>
                                                    <TableCell className='px-6 py-4 whitespace-nowrap'></TableCell>
                                                    <TableCell className='px-6 py-4 whitespace-nowrap'></TableCell>
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                        <ScrollBar orientation="horizontal" />
                                    </ScrollArea>
                                </DialogContent>
                            )}
                        </Dialog>
                    </div>
                ))}
            </div>
        </>
    );
};

export default FaturasResumo;