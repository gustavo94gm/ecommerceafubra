'use client';
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import axios from 'axios';

const fetchOrders = async (setGeneralOrders) => {
  try {
    const response = await axios.get('/api/getOrders');
    setGeneralOrders(response.data);
  } catch (error) {
    console.error('Error fetching orders:', error);
  }
};

const fetchOrderById = async (orderNumber, setOrdersById) => {
  try {
    const response = await axios.get(`/api/getOrdersById?orderNumber=${orderNumber}`);
    setOrdersById(response.data);
  } catch (error) {
    console.error('Error fetching orders:', error);
  }
};

export default function Home() {
  const [orderNumber, setOrderNumber] = useState('');
  const [generalOrders, setGeneralOrders] = useState([]);
  const [ordersById, setOrdersById] = useState([]);

  const handleGeneralSubmit = (event) => {
    event.preventDefault();
    fetchOrders(setGeneralOrders);
  };

  const handleIdSubmit = (event) => {
    event.preventDefault();
    fetchOrderById(orderNumber, setOrdersById);
  };

  return (
    <div className='flex flex-col items-center justify-center'>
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
      <div className='flex gap-[10rem]'>
        <div className='h-[36rem] w-[35rem] overflow-auto'>
          <h2>Pedidos geral retornados:</h2>
          <pre>{JSON.stringify(generalOrders, null, 2)}</pre>
        </div>
        <div className='h-[36rem] w-[35rem] overflow-scroll'>
          <h2>Pedidos por ID retornados:</h2>
          <pre>{JSON.stringify(ordersById, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}