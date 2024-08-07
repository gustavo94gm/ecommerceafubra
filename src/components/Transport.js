import React, { useState } from 'react';
import JSZip from 'jszip';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import axios from 'axios';

export default function Transport() {
    const [files, setFiles] = useState([]);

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
                    const chave = xmlDoc.getElementsByTagName("chave")[0].textContent;
                    extractedFiles.push({ name: zipEntry.name, content, chave });
                }
            });
            setFiles(extractedFiles);
        } else {
            alert("Por favor, selecione um arquivo .zip");
        }
    };

    const cadastrarChave = async (chave) => {
        try {
            const response = await axios.post('/api/postChave', { chave }, {
                headers: {
                    'Content-Type': 'application/json',
                },
            });
    
            if (response.status !== 201) {
                throw new Error('Erro ao cadastrar a chave.');
            }
    
            console.log('Chave cadastrada com sucesso!', response.data);
        } catch (error) {
            console.error('Erro:', error);
        }
    };

    const handleSubmit = () => {
        files.forEach(file => {
            cadastrarChave(file.chave);
        });
        console.log(files);
    };

    return (
        <div className="flex flex-col justify-center items-center mt-20">
            <h1>Cadastro de faturas transportadoras</h1>
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="outline">Cadastrar Fatura</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Cadastro Fatura Transportadora</DialogTitle>
                        <DialogDescription>
                            Para cadastrar uma fatura de transportadora, selecione o arquivo com os dados de transporte.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="items-center gap-4">
                            <Input type='file' accept='.zip' className='w-full' multiple={false} onChange={handleFileChange} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" onClick={handleSubmit}>Salvar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}