import React, { useState } from 'react';
import JSZip from 'jszip';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Check, ChevronsUpDown, CalendarIcon, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from '@/components/ui/label';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import axios from 'axios';
import { toast, ToastContainer, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Calendar } from '@/components/ui/calendar';

export const transportadoras = [
    {
        id: 1,
        value: "bauer_express",
        label: "Bauer Express",
    },
    {
        id: 2,
        value: 'braspress',
        label: 'Braspress',
    },
    {
        id: 3,
        value: 'carvalima_transportes',
        label: 'Carvalima Transportes',
    },
    {
        id: 4,
        value: 'correios',
        label: 'Correios',
    },
    {
        id: 5,
        value: 'direcional',
        label: 'Direcional',
    },
    {
        id: 6,
        value: 'eu_entrego',
        label: 'Eu Entrego',
    },
    {
        id: 7,
        value: 'jet_express',
        label: 'J&T Express',
    },
    {
        id: 8,
        value: 'mercado_livre',
        label: 'Mercado Livre',
    },
    {
        id: 9,
        value: 'pajucara',
        label: 'Pajucara',
    },
    {
        id: 10,
        value: 'paulineris',
        label: 'Paulineris',
    },

    {
        id: 11,
        value: 'rodonaves',
        label: 'Rodonaves',
    },
    {
        id: 12,
        value: 'total_express',
        label: 'Total Express',
    },
    {
        id: 13,
        value: 'transporte_generoso',
        label: 'Transporte Generoso',
    },
    {
        id: 14,
        value: 'tw_transportes',
        label: 'TW Transportes',
    },
    {
        id: 15,
        value: 'transito_brasil',
        label: 'Transito Brasil'
    }
]

export default function Transport() {
    const [files, setFiles] = useState([]);
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState("");
    const [numeroDaFatura, setNumeroDaFatura] = useState('');
    const [valorTotalFatura, setValorTotalFatura] = useState('');
    const [loading, setLoading] = useState(false);
    const [dataFatura, setDataFatura] = useState(new Date());
    const [date, setDate] = React.useState(null);
    const [openPopover, setOpenPopover] = useState(false);

    const handleFileChange = async (event) => {
        const file = event.target.files[0];
        if (file && file.name.endsWith('.zip')) {
            const zip = new JSZip();
            const zipContent = await zip.loadAsync(file);
            const extractedFiles = [];
            zipContent.forEach(async (relativePath, zipEntry) => {
                if (zipEntry.name.endsWith('.xml')) {
                    const content = await zipEntry.async("text");
                    const parser = new DOMParser();
                    const xmlDoc = parser.parseFromString(content, "application/xml");
                    const chave = xmlDoc.getElementsByTagName("chave")[0]?.textContent || xmlDoc.getElementsByTagName("chCTe")[0]?.textContent;
                    const valorCteTransportadora = parseFloat(xmlDoc.getElementsByTagName("vRec")[0].textContent);
                    const nCT = xmlDoc.getElementsByTagName("nCT")[0].textContent;
                    const UFEnv = xmlDoc.getElementsByTagName("UFEnv")[0].textContent;
                    const xMunIni = xmlDoc.getElementsByTagName("xMunIni")[0].textContent;
                    const UFFim = xmlDoc.getElementsByTagName("UFFim")[0].textContent;
                    const dataDeEmissao = xmlDoc.getElementsByTagName("dhEmi")[0].textContent;
                    const transportadora = xmlDoc.getElementsByTagName('xNome')[0].textContent;
                    const cnpjEmitente = xmlDoc.getElementsByTagName("CNPJ")[0].textContent;
                    const valorIcms = parseFloat(xmlDoc.getElementsByTagName("vICMS")[0]?.textContent);
                    const xMunFim = xmlDoc.getElementsByTagName("xMunFim")[0].textContent;
                    extractedFiles.push({ name: zipEntry.name, content, chave, valorCteTransportadora, nCT, UFEnv, xMunIni, UFFim, xMunFim, dataDeEmissao, transportadora, cnpjEmitente, valorIcms });
                }
            });
            setFiles(extractedFiles);
        } else {
            toast.error("Por favor, selecione um arquivo .zip");
        }
    };

    const fetchIntelipostData = async (chave) => {
        try {
            const response = await axios.get(`/api/intelipost/getPedidoByChave?chave=${chave}`);
            const { sales_order_number: idDoPedido } = response.data;

            if (idDoPedido) {
                if (idDoPedido.endsWith('-01')) {
                    return await fetchVtexOrder(idDoPedido);
                } else {
                    return await fetchAnyMarketOrder(idDoPedido);
                }
            } else {
                throw new Error('ID do pedido não encontrado na Intelipost.');
            }
        } catch (error) {
            console.error(`Erro ao buscar dados da Intelipost para a chave ${chave}:`, error.message);
            return { valorPagoCliente: 'Erro ao buscar', idDoPedido: 'Erro ao buscar' };
        }
    };

    const fetchAnyMarketOrder = async (idDoPedido) => {
        try {
            const response = await axios.get(`/api/anymarket/getOrdersById?marketplaceId=${idDoPedido}`);
            const { freight, createdAt } = response.data;
            return { valorPagoCliente: freight, idDoPedido: idDoPedido, freight, dataDoPedido: createdAt };
        } catch (error) {
            console.error(`Erro ao buscar dados da AnyMarket para o pedido ${idDoPedido}:`, error.message);
            return { valorPagoCliente: 'Erro ao buscar', idDoPedido: 'Erro ao buscar', freight: null, dataDoPedido: 'Erro ao buscar' };
        }
    };

    const fetchVtexOrder = async (idDoPedido) => {
        try {
            const response = await axios.get(`/api/vtex/getPedido?orderId=${idDoPedido}`);
            const { freightValue, orderId, creationDate, ratesAndBenefitsData } = response.data;
            const descontos = ratesAndBenefitsData.rateAndBenefitsIdentifiers.map(identifier => identifier.name).join(', ');

            return {
                valorPagoCliente: freightValue || 0,
                idDoPedido: orderId || 'Devolucao',
                freight: freightValue || 0,
                dataDoPedido: creationDate || null,
                descontos: descontos
            };
        } catch (error) {
            console.error(`Erro ao buscar dados da VTEX para o pedido ${idDoPedido}:`, error.message);
            return {
                valorPagoCliente: 0,
                idDoPedido: 'Devolucao',
                freight: 0,
                dataDoPedido: null,
                descontos: null
            };
        }
    };

    const cadastrarFaturaComCtes = async (ctes, valorTotalFatura, transportadoraId, numeroDaFatura, dataFatura) => {
        try {
            const response = await axios.post('/api/postChave', {
                ctes,
                valorTotalFatura,
                transportadoraId,
                numeroDaFatura,
                dataFatura
            });

            if (response.status === 201) {
                console.log('Fatura cadastrada:', response.data);
            }
        } catch (error) {
            console.error('Erro ao cadastrar fatura:', error.message);
            toast.error('Erro ao cadastrar fatura', {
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
        }
    };

    const handleSubmit = async () => {
        if (!value || !numeroDaFatura || !valorTotalFatura || files.length === 0 || !dataFatura) {
            toast.info('Preencha todos os campos corretamente!', {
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
            return;
        }

        const loadingToast = toast("Cadastrando fatura...", {
            position: "bottom-right",
            theme: "colored",
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            transition: Slide,
            isLoading: true,
        });

        try {
            const selectedTransportadora = transportadoras.find(t => t.value === value);
            if (!selectedTransportadora) {
                toast.error('Transportadora não encontrada!', {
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
                return;
            }
            const transportadoraId = selectedTransportadora.id;

            const valorTotalFaturaNumerico = parseFloat(valorTotalFatura.replace(',', '.'));

            const ctes = await Promise.all(files.map(async (file) => {
                const { chave, valorCteTransportadora, nCT, UFEnv, xMunIni, UFFim, xMunFim, dataDeEmissao, transportadora, cnpjEmitente, valorIcms } = file;
                const { valorPagoCliente, idDoPedido, dataDoPedido, descontos } = await fetchIntelipostData(chave);
                return {
                    chave,
                    valorCteTransportadora,
                    valorPagoCliente,
                    idDoPedido,
                    dataDoPedido,
                    nCT,
                    UFEnv,
                    xMunIni,
                    dataDeEmissao,
                    transportadora,
                    cnpjEmitente,
                    valorIcms,
                    UFFim,
                    xMunFim,
                    descontos
                };
            }));

            await cadastrarFaturaComCtes(ctes, valorTotalFaturaNumerico, transportadoraId, numeroDaFatura, dataFatura);
            toast.update(loadingToast, {
                render: "Fatura cadastrada com sucesso!",
                type: "success",
                isLoading: false,
                autoClose: 5000,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
        } catch (error) {
            toast.update(loadingToast, {
                render: "Erro ao cadastrar fatura",
                type: "error",
                isLoading: false,
                autoClose: 5000,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });
        }
    };

    return (
        <div className="flex flex-col justify-center items-center">
            <ToastContainer />
            <Dialog>
                <DialogTrigger asChild>
                    <Button>Cadastrar Fatura</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Cadastro Fatura Transportadora</DialogTitle>
                        <DialogDescription>
                            Para cadastrar uma fatura de transportadora, selecione o arquivo com os dados de transporte e preencha os campos abaixo.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="items-center gap-4 mb-1">
                            <Popover open={open} onOpenChange={setOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={open}
                                        className="w-full justify-between pl-2"
                                    >
                                        {value
                                            ? transportadoras.find((transportadoras) => transportadoras.value === value)?.label
                                            : "Selecione a transportadora"}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="p-0">
                                    <Command>
                                        <CommandInput placeholder="Pesquise uma transportadora" />
                                        <CommandList>
                                            <CommandEmpty>Transportadora não encontrada</CommandEmpty>
                                            <CommandGroup>
                                                {transportadoras.map((transportadoras) => (
                                                    <CommandItem
                                                        key={transportadoras.value}
                                                        value={transportadoras.value}
                                                        onSelect={(currentValue) => {
                                                            setValue(currentValue === value ? "" : currentValue)
                                                            setOpen(false)
                                                        }}
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                value === transportadoras.value ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                        {transportadoras.label}
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>
                        <div>
                            <Label className='ml-2'>Número da fatura</Label>
                            <Input
                                type='text'
                                placeholder='Número da fatura'
                                className='mb-3'
                                value={numeroDaFatura}
                                onChange={(e) => setNumeroDaFatura(e.target.value)}
                            />
                            <Label className='ml-2'>Data da fatura</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-full justify-start text-left mb-3",
                                            !date && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {date ? format(date, "PPP", { locale: ptBR }) : <span>Selecione a data</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        value={date}
                                        onChange={(e) => setDate(e)}
                                        selected={dataFatura}
                                        onSelect={(selectedDate) => {
                                            setDataFatura(selectedDate);
                                            setDate(selectedDate);
                                            setOpenPopover(false);
                                        }}
                                        locale={ptBR}
                                    />
                                </PopoverContent>
                            </Popover>
                            <Label className='ml-2'>Valor total da fatura</Label>
                            <Input
                                type='text'
                                placeholder='Valor total da fatura'
                                className='mb-6'
                                value={valorTotalFatura}
                                onChange={(e) => setValorTotalFatura(e.target.value)}
                            />
                            <Label className='ml-2'>Arquivo .zip contendo os arquivos XML</Label>
                            <Input type='file' accept='.zip' multiple={false} onChange={handleFileChange} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" onClick={handleSubmit} disabled={loading}>
                            {loading ? 'Carregando...' : <Save size={25} className="mr-2" />} Salvar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}