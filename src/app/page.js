'use client';
import React from 'react';
import Transport from '@/components/Transport';
import TransportadorasTable from '@/components/TransportadorasTable';
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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

const SHEET_SIDES = ["left"]

export default function Home() {

  return (
    <>
      <div>
        <title>Lista Geral Transportadoras</title>
        <div className="grid grid-cols-2 gap-2">
          {SHEET_SIDES.map((side) => (
            <Sheet key={side}>
              <SheetTrigger asChild>
                <Button className='w-[10rem] m-10'> <Menu className='mr-3'/>Menu</Button>
              </SheetTrigger>
              <SheetContent side={side}>
                <SheetHeader>
                  <SheetTitle>Navegue pelas páginas</SheetTitle>
                </SheetHeader>
                <Link
                  href="/faturas"
                >
                  <Button>Faturas</Button>
                </Link>
              </SheetContent>
            </Sheet>
          ))}
        </div>
      </div>
      <div>
        <Transport />
        <div className='mt-14'>
          <h1 className="scroll-m-20 text-center text-4xl font-extrabold tracking-tight lg:text-5xl">
            Lista Faturas de Transportadoras
          </h1>
          <TransportadorasTable />
        </div>
      </div>
    </>
  );
}