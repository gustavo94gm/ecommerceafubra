import React from "react";
import Sidebar from "@/components/Menu";
import ProdutosComponent from "./Produtos";

const Produtos = () => {
    return (
        <>
            <div className="flex">
                <Sidebar />
            </div>
            <div className="mt-28">
                <title>Cadastro Produtos</title>
                <div className="mx-10">
                    <ProdutosComponent />
                </div>
            </div>
        </>
    );
}

export default Produtos;