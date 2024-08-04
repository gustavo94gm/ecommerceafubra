import React, { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogOverlay, DialogContent, DialogHeader, DialogFooter, DialogClose, DialogTrigger, DialogTitle, DialogDescription } from "./ui/dialog";

export default function Transport() {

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
                            Para cadastrar uma fatura de transportadora, selecione o arquivo com os dados de trasnporte.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="items-center gap-4">
                            <Input type='file' accept='.csv, .xml' className='w-full' />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit">Salvar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}