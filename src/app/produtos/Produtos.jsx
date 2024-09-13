"use client";
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Bot } from 'lucide-react';

const ProdutosComponent = () => {
    const [productId, setProductId] = useState('');
    const [productData, setProductData] = useState(null);
    const [editableData, setEditableData] = useState({});
    const [error, setError] = useState(null);

    const handleInputChange = (e) => {
        setProductId(e.target.value);
    };

    const handleSearch = async () => {
        try {
            const response = await fetch(`/api/vtex/getProduto?productId=${productId}`);
            const data = await response.json();
            if (response.ok) {
                setProductData(data);
                setEditableData(data.reduce((acc, item) => {
                    acc[item.Id] = item.Value[0];
                    return acc;
                }, {}));
                setError(null);
            } else {
                setProductData(null);
                setEditableData({});
                setError(data.error);
            }
        } catch (error) {
            setProductData(null);
            setEditableData({});
            setError('Failed to fetch product');
        }
    };

    const handleTextareaChange = (id, value) => {
        setEditableData(prevData => ({
            ...prevData,
            [id]: value
        }));
    };

    const handleUpdate = async () => {
        const updatedData = productData.map(item => ({
            Id: item.Id,
            Name: item.Name,
            Value: [editableData[item.Id]]
        }));

        try {
            const response = await fetch('/api/vtex/postProduto', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ productData: updatedData })
            });

            const result = await response.json();
            if (response.ok) {
                alert('Product updated successfully');
                console.log('Information updated:', result.data);
            } else {
                console.log(`Failed to update product: ${result.error}`);
            }
        } catch (error) {
            console.log('Failed to update product');
        }
    };

    return (
        <div className="mx-10 mb-10">
            <h4 className="scroll-m-20 text-xl font-semibold tracking-tight">Busca de informações de produtos</h4>
            <Input type="text" value={productId} onChange={handleInputChange} placeholder="Coloque aqui o ID do produto" />
            <Button onClick={handleSearch} className='mt-3'>Buscar Produto</Button>
            {error && <p className="text-red-500">{error}</p>}
            {productData && (
                <div className="mt-4">
                    <h2 className="scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0 mb-10">Retorno da Vtex com os dados do produto:</h2>
                    <Button><Bot size={25} className="mr-2" />Gerar informações</Button>
                    {productData.map((item) => (
                        <div key={item.Id} className="mb-4 mt-10">
                            <label htmlFor={`textarea-${item.Id}`} className="block text-sm font-medium text-gray-700">
                                {item.Name}
                            </label>
                            <Textarea
                                id={`textarea-${item.Id}`}
                                value={editableData[item.Id] || ''}
                                onChange={(e) => handleTextareaChange(item.Id, e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                    ))}
                    <Button onClick={handleUpdate}>Enviar informações atualizadas</Button>
                </div>
            )}
        </div>
    );
}

export default ProdutosComponent;