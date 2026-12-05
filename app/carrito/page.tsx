'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { obtenerCarrito, eliminarDelCarrito } from '@/services/database';

export default function CarritoPage() {
  const [carrito, setCarrito] = useState<any[]>([]);

  useEffect(() => {
    setCarrito(obtenerCarrito());
  }, []);

  // Función segura para transformar precios chilenos como "$4.500" en el número entero 4500
  const parsearPrecioAEntero = (precioStr: string) => {
    if (!precioStr) return 0;
    // Eliminamos el signo pesos, los puntos de miles y cualquier espacio
    const limpio = precioStr.replace('$', '').replace(/\./g, '').trim();
    const numero = parseInt(limpio, 10);
    return isNaN(numero) ? 0 : numero;
  };

  const handleModificarCantidad = (item: any, cantidadDelta: number) => {
    let actual = obtenerCarrito();
    const index = actual.findIndex((p: any) => p.id === item.id);
    if (index !== -1) {
      actual[index].cantidad = (actual[index].cantidad || 1) + cantidadDelta;
      if (actual[index].cantidad <= 0) {
        actual = actual.filter((p: any) => p.id !== item.id);
      }
      localStorage.setItem('mi_tienda_carrito', JSON.stringify(actual));
      setCarrito([...actual]);
    }
  };

  const handleEliminar = (id: string) => {
    const nuevo = eliminarDelCarrito(id);
    setCarrito([...nuevo]);
  };

  // Sumatoria total exacta utilizando enteros puros en pesos chilenos
  const total = carrito.reduce((acc, item) => {
    const precioUnitario = parsearPrecioAEntero(item.price);
    const cantidad = item.cantidad || 1;
    return acc + (precioUnitario * cantidad);
  }, 0);

  return (
    <div className="container my-5" style={{ maxWidth: '900px' }}>
      <h2 className="text-center mb-4 fw-bold">Tu Carrito de Compras</h2>
      
      {carrito.length === 0 ? (
        <div className="text-center py-5">
          <p className="fs-5 text-muted">Tu carrito está vacío.</p>
          <Link href="/productos" className="btn btn-primary mt-3 fw-bold">Volver a Productos</Link>
        </div>
      ) : (
        <div className="row">
          <div className="col-lg-8">
            <ul className="list-group mb-3 shadow-sm">
              {carrito.map((item, index) => {
                const precioUnitario = parsearPrecioAEntero(item.price);
                const cantidad = item.cantidad || 1;
                const subtotalItem = precioUnitario * cantidad;

                return (
                  <li key={item.id || index} className="list-group-item d-flex justify-content-between align-items-center p-3">
                    <div>
                      <h6 className="my-0 fw-bold">{item.name}</h6>
                      <small className="text-muted">Precio unitario: {item.price}</small>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                      {/* Botones de control de cantidad (+ y -) */}
                      <div className="btn-group btn-group-sm" role="group">
                        <button className="btn btn-outline-secondary px-2" onClick={() => handleModificarCantidad(item, -1)}>-</button>
                        <button className="btn btn-light disabled fw-bold text-dark px-3">{cantidad}</button>
                        <button className="btn btn-outline-secondary px-2" onClick={() => handleModificarCantidad(item, 1)}>+</button>
                      </div>

                      <span className="text-success fw-bold">${subtotalItem.toLocaleString('es-CL')}</span>
                      
                      <button className="btn btn-sm btn-danger" onClick={() => handleEliminar(item.id)}>
                        Eliminar
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          
          <div className="col-lg-4">
            <div className="card shadow-sm border-0 bg-light p-3">
              <h5 className="card-title fw-bold mb-3">Resumen de Compra</h5>
              <div className="d-flex justify-content-between mb-3">
                <span>Total a pagar:</span>
                <strong className="fs-4 text-success">${total.toLocaleString('es-CL')}</strong>
              </div>
              <Link href="/compra" className="btn btn-success w-100 fw-bold py-2">
                Comprar ahora
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}