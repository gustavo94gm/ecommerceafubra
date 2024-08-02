'use client';
import axios from 'axios';
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

const getOrders = async (orderNumber) => {
  try {
    const response = await axios.get(`/api/getOrders?orderNumber=${orderNumber}`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log(response.data);
  } catch (error) {
    console.error(error);
  }
};

export default function Home() {
  const [orderNumber, setOrderNumber] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    getOrders(orderNumber);
  };

  return (
    <div className='flex flex-col items-center justify-center'>
      <form onSubmit={handleSubmit}>
        <Label> Order Number </Label>
        <Input
          className='border border-gray-400 p-2'
          type='text'
          placeholder='Número do pedido'
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
        />
        <Button type='submit'>Get Orders</Button>
      </form>
      <div>
        <h2>Orders</h2>
      </div>
    </div>
  );
}