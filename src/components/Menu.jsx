import React from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger, } from "@/components/ui/sheet";
import Link from 'next/link';
import { Menu, LayoutDashboard, Wallet, House, ScrollText, PackageSearch, CircleDollarSign, FileEdit } from 'lucide-react';

export default function Sidebar() {
  const SHEET_SIDES = ["left"]
  const links = [
    { href: "/", label: "Página Inicial", icon: House },
    { href: "/listaCtes", label: "Lista das Ctes", icon: ScrollText },
    { href: "/dashboard", label: "Dashbord", icon: LayoutDashboard },
    { href: "/faturas", label: "Faturas", icon: Wallet },
    { href: "/produtos", label: "Produtos", icon: PackageSearch },
    { href: "/pagamentos", label: "Pagamentos", icon: CircleDollarSign },
    { href: "/edit", label: "Editar Fatura", icon: FileEdit },
  ];

  return (
    <div className="gap-2 fixed z-20">
      {SHEET_SIDES.map((side) => (
        <Sheet key={side}>
          <SheetTrigger asChild>
            <Button className='w-[10rem] m-10'>
              <Menu className='mr-3' />Menu
            </Button>
          </SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle className='mt-5'>Navegue pelas páginas</SheetTitle>
            </SheetHeader>
            <div className='grid grid-cols-2 gap-1 max-sm:flex max-sm:flex-col'>
              {links.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href}>
                  <Button className='mt-5 w-auto min-w-40'>
                    <Icon size={25} className="mr-2" />
                    {label}
                  </Button>
                </Link>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}