"use client"
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Bot } from 'lucide-react';

const fieldNames = {
    Name: "Nome do Produto",
    LinkId: "ID do Link",
    Description: "Descrição",
    MetaTagDescription: "Descrição Curta (MetaTagDescription)",
    KeyWords: "Palavras-chave",
    Title: "Título",
    CategoryId: "ID da Categoria",
    BrandId: "ID da Marca"
};

const ProdutosComponent = () => {
    const [productId, setProductId] = useState('');
    const [productData, setProductData] = useState(null);
    const [additionalProductData, setAdditionalProductData] = useState(null);
    const [editableData, setEditableData] = useState({});
    const [error, setError] = useState(null);

    const handleInputChange = (e) => {
        setProductId(e.target.value);
    };

    const handleSearch = async () => {
        try {
            const [response1, response2] = await Promise.all([
                fetch(`/api/vtex/getProduto?productId=${productId}`),
                fetch(`/api/vtex/getDescricaoProduto?productId=${productId}`)
            ]);

            const data1 = await response1.json();
            const data2 = await response2.json();

            if (response1.ok && response2.ok) {
                setProductData(data1);
                setAdditionalProductData(data2);

                const newEditableData = {};
                Object.keys(fieldNames).forEach(field => {
                    newEditableData[field] = data2[field] || '';
                });

                data1.forEach(item => {
                    newEditableData[item.Id] = item.Value[0] || '';
                });

                setEditableData(newEditableData);
                setError(null);
            } else {
                setProductData(null);
                setAdditionalProductData(null);
                setEditableData({});
                setError(data1.error || data2.error);
            }
        } catch (error) {
            setProductData(null);
            setAdditionalProductData(null);
            setEditableData({});
            setError('Failed to fetch product');
        }
    };

    const handleTextareaChange = (field, value) => {
        setEditableData(prevData => ({
            ...prevData,
            [field]: value
        }));
    };

    const handleUpdate = async () => {
        const updatedAdditionalProductData = {};
        Object.keys(fieldNames).forEach(field => {
            updatedAdditionalProductData[field] = editableData[field];
        });

        const updatedProductData = productData.map(item => ({
            Id: item.Id,
            Name: item.Name,
            Value: [editableData[item.Id]]
        }));

        try {
            const response1 = await fetch('/api/vtex/postProdutoDescricao', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ productId, ...updatedAdditionalProductData })
            });

            const result1 = await response1.json();
            if (response1.ok) {
                console.log('Additional product data updated successfully:', result1);
            } else {
                console.error('Failed to update additional product data:', result1.error);
            }

            const response2 = await fetch('/api/vtex/postProduto', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ productData: updatedProductData })
            });

            const result2 = await response2.json();
            if (response2.ok) {
                console.log('Product data updated successfully:', result2);
            } else {
                console.error('Failed to update product data:', result2.error);
            }
        } catch (error) {
            console.error('Failed to update data:', error);
        }
    };

    const handleGenerateInfo = async (api) => {
        try {
            const response = await fetch(`/api/${api}/descricaoProduto`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ productData, additionalProductData })
            });
    
            const result = await response.json();
            if (response.ok) {
                const cleanedGeneratedInfo = result.generatedInfo.replace(/```json|```/g, '').trim();
                const generatedInfo = JSON.parse(cleanedGeneratedInfo);
    
                const newEditableData = { ...editableData };
                Object.keys(fieldNames).forEach(field => {
                    if (generatedInfo[field] !== undefined) {
                        newEditableData[field] = generatedInfo[field];
                    }
                });
    
                const productDetails = generatedInfo.ProductAttributes || [];
    
                const newProductData = productData.map(item => {
                    const generatedItem = productDetails.find(detail => detail.Id === item.Id);
                    return generatedItem ? { ...item, Value: generatedItem.Value } : item;
                });
    
                setEditableData(newEditableData);
                setProductData(newProductData);
            } else {
                console.error(`Failed to generate product info with ${api}:`, result.error);
            }
        } catch (error) {
            console.error(`Failed to generate product info with ${api}:`, error);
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
                    <Button onClick={() => handleGenerateInfo('openai')}><Bot size={25} className="mr-2" />Gerar informações com OpenAI</Button>
                    <Button onClick={() => handleGenerateInfo('gemini')} className='ml-2'><Bot size={25} className="mr-2" />Gerar informações com Gemini</Button>
                    {additionalProductData && (
                        <div className="mt-4">
                            <h2 className="scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0 mb-10">Dados do produto:</h2>
                            {Object.keys(fieldNames).map(field => (
                                <div key={field} className={`mb-4 mt-5 ${field === 'CategoryId' || field === 'BrandId' ? 'hidden' : ''}`}>
                                    <label htmlFor={`textarea-${field}`} className="block text-sm font-medium text-gray-700">
                                        {fieldNames[field]}
                                    </label>
                                    <Textarea
                                        id={`textarea-${field}`}
                                        value={editableData[field] || ''}
                                        onChange={(e) => handleTextareaChange(field, e.target.value)}
                                        className="mt-1 block w-full"
                                        disabled={field === 'CategoryId' || field === 'BrandId'}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                    <div className="mt-4">
                        <h2 className="scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0 mb-10">Especificações do produto:</h2>
                        {productData.map((item) => (
                            <div key={item.Id} className="mb-4 mt-5">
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
                    </div>
                    <Button onClick={handleUpdate}>Enviar dados atualizados</Button>
                </div>
            )}
        </div>
    );
}

export default ProdutosComponent;