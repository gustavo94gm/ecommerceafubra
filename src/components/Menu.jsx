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
import { Menu } from 'lucide-react';

export default function Sidebar() {
    const SHEET_SIDES = ["left"]

    return (
        <div className="grid grid-cols-2 gap-2">
            {SHEET_SIDES.map((side) => (
                <Sheet key={side}>
                    <SheetTrigger asChild>
                        <Button className='w-[10rem] m-10'> <Menu className='mr-3' />Menu</Button>
                    </SheetTrigger>
                    <SheetContent side={side}>
                        <SheetHeader>
                            <SheetTitle>Navegue pelas páginas</SheetTitle>
                        </SheetHeader>
                        <div className='flex gap-4'>
                            <Link
                                href="/"
                            >
                                <Button className='mt-5'>Página Inicial</Button>
                            </Link>
                            <Link
                                href="/dashboard"
                            >
                                <Button className='mt-5'>Dashbord</Button>
                            </Link>
                            <Link
                                href="/faturas"
                            >
                                <Button className='mt-5'>Faturas</Button>
                            </Link>
                        </div>
                    </SheetContent>
                </Sheet>
            ))}
        </div>
    );
}