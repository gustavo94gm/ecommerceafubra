'use client';
import React, { useState } from 'react';
import Transport from '@/components/Transport';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from "@/components/ui/use-toast"
import axios from 'axios';
import { Toaster } from '@/components/ui/toaster';
import TransportadorasTable from '@/components/TransportadorasTable';

const filterOrderDataAny = (order) => {
  return {
    "ID do Pedido dentro da Anymarket": order.id,
    accountName: order.accountName,
    marketPlaceId: order.marketPlaceId,
    marketPlaceNumber: order.marketPlaceNumber,
    partnerId: order.partnerId,
    "Marketplace de compra": order.marketPlace,
    subChannel: order.subChannel,
    subChannelNormalized: order.subChannelNormalized,
    createdAt: order.createdAt,
    paymentDate: order.paymentDate,
    cancelDate: order.cancelDate,
    shippingOptionId: order.shippingOptionId,
    transmissionStatus: order.transmissionStatus,
    status: order.status,
    marketPlaceStatus: order.marketPlaceStatus,
    marketPlaceStatusComplement: order.marketPlaceStatusComplement,
    documentIntermediator: order.documentIntermediator,
    intermediateRegistrationId: order.intermediateRegistrationId,
    documentPaymentInstitution: order.documentPaymentInstitution,
    fulfillment: order.fulfillment,
    quoteReconciliation: order.quoteReconciliation,
    discount: order.discount,
    freight: order.freight,
    sellerFreight: order.sellerFreight,
    interestValue: order.interestValue,
    gross: order.gross,
    total: order.total,
    marketPlaceUrl: order.marketPlaceUrl,
    marketPlaceShipmentStatus: order.marketPlaceShipmentStatus,
  };
};

const fetchOrders = async (setGeneralOrders) => {
  try {
    const response = await axios.get('/api/anymarket/getOrders');
    setGeneralOrders(response.data);
  } catch (error) {
    console.error('Error fetching orders:', error);
  }
};

const fetchOrderById = async (orderNumber, setOrdersById) => {
  try {
    const response = await axios.get(`/api/anymarket/getOrdersById?orderNumber=${orderNumber}`);
    const filteredData = filterOrderDataAny(response.data);
    setOrdersById(filteredData);
  } catch (error) {
    console.error('Error fetching orders:', error);
  }
};

export default function Home() {
  const [orderNumber, setOrderNumber] = useState('');
  const [generalOrders, setGeneralOrders] = useState([]);
  const [ordersById, setOrdersById] = useState([]);
  const { toast } = useToast();

  const handleGeneralSubmit = (event) => {
    event.preventDefault();
    fetchOrders(setGeneralOrders);
  };

  const handleIdSubmit = (event) => {
    event.preventDefault();
    fetchOrderById(orderNumber, setOrdersById);
  };

  return (
    <>
      <div className='flex flex-col items-center justify-center'>
        <title>Busca pedidos</title>
        <div className='border-gray-600 border-[0.3rem] p-10'>
          <form onSubmit={handleGeneralSubmit} className='flex flex-col'>
            <Label>Busca pedidos Anymarket</Label>
            <Button className='mt-7' type='submit'>Get pedidos</Button>
          </form>
          <form onSubmit={handleIdSubmit} className='flex flex-col mt-7'>
            <Label>Busca pedidos Anymarket por ID</Label>
            <Input
              value={orderNumber}
              onChange={(event) => setOrderNumber(event.target.value)}
              placeholder='Digite o ID do pedido'
              className='mt-2'
            />
            <Button className='mt-2' type='submit'>Get pedidos por ID</Button>
          </form>
        </div>
        <div className='flex gap-[10rem] mt-14 max-w-full'>
          <div className='h-[36rem] w-[35rem] overflow-auto'>
            <h2>Pedidos geral retornados:</h2>
            <pre>{JSON.stringify(generalOrders, null, 2)}</pre>
          </div>
          <div className='h-[36rem] w-[35rem] overflow-scroll'>
            <h2>Pedidos por ID retornados:</h2>
            <pre>{JSON.stringify(ordersById, null, 2)}</pre>
          </div>
        </div>
        <Toaster />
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