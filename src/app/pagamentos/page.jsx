import React from "react";
import Sidebar from "@/components/Menu";
import Tabela from "./Tabela";

export default function Pagamentos() {

    return (
        <>
            <div className="flex">
                <title>Pagamentos</title>
                <Sidebar />
            </div>
            <div className='mt-10'>
                <Tabela />
            </div>
        </>
    )
}