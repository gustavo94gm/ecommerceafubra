import React from "react";
import Sidebar from "@/components/Menu";
import ProdutosComponent from "./Produtos";

const Produtos = () => {
    return (
        <>
            <Sidebar />
            <title>Cadastro Produtos</title>
            <div className="mx-10">
                <ProdutosComponent />
            </div>
        </>
    );
}

export default Produtos;