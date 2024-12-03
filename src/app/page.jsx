"use client"
import React from "react";
import Sidebar from "@/components/Menu";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import Transport from "./listaCtes/Transport";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const cardData = [
    {
        title: "Quero Cadastrar uma Fatura",
        description: "Cadastro de Faturas",
        content: "Nesse botão, você pode cadastrar a fatura de alguma transportadora.",
        footer: <Transport />,
    },
    {
        title: "Dashboard de Faturas",
        description: "Dashboard Completo",
        content: "Aqui você pode visualizar o dashboard das faturas com valores completos.",
        footer: <Button><Link href='./dashboard'>Dashboard</Link></Button>,
    },
    {
        title: "Todas as Ctes",
        description: "Lista de Ctes",
        content: "Visualize todas as Ctes cadastradas com seus valores e descontos.",
        footer: <Button><Link href='./listaCtes'>Lista</Link></Button>,
    },
    {
        title: "Faturas Separadas",
        description: "Todas as Faturas",
        content: "Você pode visualizar todas as faturas cadastradas.",
        footer: <Button><Link href='./faturas'>Faturas</Link></Button>,
    },
    {
        title: "Cadastro de Informações de Produtos",
        description: "Cadastro de Produtos",
        content: "Aqui você pode cadastrar informações de produtos utilizando IA.",
        footer: <Button><Link href='./produtos'>Cadastro de Produtos</Link></Button>,
    },
    {
        title: "Diferença de Pagamentos",
        description: "Resumos sobre pagamentos",
        content: "Resumo de todas as faturas com as diferenças de pagamentos realizados.",
        footer: <Button><Link href='./pagamentos'>Pagamentos</Link></Button>,
    },
    {
        title: "Editar Faturas",
        description: "Editar Faturas em Massa",
        content: "Editar faturas já cadastradas.",
        footer: <Button><Link href='./edit'>Editar</Link></Button>,
    }
];

const CardComponent = ({ data }) => (
    <Card className='w-[20rem] h-[20rem] flex flex-col justify-between overflow-auto'>
        <div>
            <CardHeader>
                <CardTitle>{data.title}</CardTitle>
                <CardDescription>{data.description}</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="leading-7 [&:not(:first-child)]:mt-6">{data.content}</p>
            </CardContent>
        </div>
        <CardFooter>
            {data.footer}
        </CardFooter>
    </Card>
);

export default function paginaInicial() {
    return (
        <div className="flex flex-col min-h-screen">
            <title>Página Inicial</title>
            <Sidebar />
            <div className="flex-grow mt-10">
                <h1 className="scroll-m-20 mt-28 text-center text-4xl font-extrabold tracking-tight lg:text-5xl">
                    Página Inicial
                </h1>
                <p className="text-2xl text-center">Bem-vindo ao sistema de controle</p>
                <div className="mt-10 gap-10 mx-10 flex items-center justify-center flex-wrap mb-10">
                    {cardData.map((data, index) => (
                        <CardComponent key={index} data={data} />
                    ))}
                </div>
            </div>
            <div className="mt-auto mb-4 bg-gray-200 m-5 flex h-auto min-h-16 text-center items-center justify-center flex-col rounded-[5px]">
                <h4 className="scroll-m-20 text-xl font-semibold tracking-tight p-2">
                    Se você tiver alguma dúvida, sugestão de correção, possível nova funcionalidade ou enfrantando algum problema, consulte a documentação ou entre em contato com o suporte.
                </h4>
                <h4 className="scroll-m-20 text-xl font-semibold tracking-tight p-1">
                    Desenvolvido por Gustavo Mueller [Ecommerce]
                </h4>
            </div>
        </div>
    );
}
