import React from "react";
import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import Link from 'next/link';
import { Menu, LayoutDashboard, Wallet, House } from 'lucide-react';

export default function Sidebar() {
    const SHEET_SIDES = ["left"]

    return (
        <div className="gap-2">
            {SHEET_SIDES.map((side) => (
                <Sheet key={side}>
                    <SheetTrigger asChild>
                        <Button className='w-[10rem] m-10'> <Menu className='mr-3' />Menu</Button>
                    </SheetTrigger>
                    <SheetContent side={side}>
                        <SheetHeader>
                            <SheetTitle>Navegue pelas páginas</SheetTitle>
                        </SheetHeader>
                        <div className='grid grid-cols-2 gap-1'>
                            <Link
                                href="/"
                            >
                                <Button className='mt-5'><House size={25} className="mr-2" />Página Inicial</Button>
                            </Link>
                            <Link
                                href="/dashboard"
                            >
                                <Button className='mt-5'><LayoutDashboard size={25} className="mr-2" /> Dashbord</Button>
                            </Link>
                            <Link
                                href="/faturas"
                            >
                                <Button className='mt-3'><Wallet size={25} className="mr-2" /> Faturas</Button>
                            </Link>
                            <Link
                                href="/produtos"
                            >
                                <Button className='mt-3'><Wallet size={25} className="mr-2" /> Produtos</Button>
                            </Link>
                        </div>
                    </SheetContent>
                </Sheet>
            ))}
        </div>
    );
}