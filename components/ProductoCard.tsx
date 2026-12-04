// components/ProductoCard.tsx
'use client'; // Necesario en Next.js para usar useState y onClick

import React, { useState } from 'react';
import { agregarAlCarrito } from '../services/database';

// Definimos la estructura de las Props que recibirá el componente
interface ProductoProps {
  id: string;
  name: string;
  price: string;
  category: string;
  stocked: boolean;
  image_name?: string;
}

export default function ProductoCard({ id, name, price, category, stocked, image_name }: ProductoProps) {
  // Manejo de estado: Mensaje de confirmación al agregar al carro
  const [mensaje, setMensaje] = useState<string>('');

  const handleComprar = () => {
    // Le pasamos el objeto completo del producto que espera la base de datos
    const productoActual = { id, name, price, category, stocked, image_name };
    agregarAlCarrito(productoActual);
    
    setMensaje('¡Añadido al carrito!');
    
    // El mensaje desaparece después de 2 segundos
    setTimeout(() => setMensaje(''), 2000);
  };

  return (
    <div className="card h-100 shadow-sm position-relative">
      {/* Marcador de categoría usando Bootstrap */}
      <span className="badge bg-secondary position-absolute top-0 end-0 m-2">
        {category}
      </span>
      
      <div className="card-body d-flex flex-column text-center mt-3">
        <h5 className="card-title fw-bold">{name}</h5>
        <p className="card-text text-success fs-4">{price}</p>
        
        {/* Renderizado condicional de stock */}
        <p className={`card-text ${stocked ? 'text-primary' : 'text-danger'}`}>
          {stocked ? 'En stock' : 'Agotado'}
        </p>

        {mensaje && <div className="alert alert-success p-1 mt-2">{mensaje}</div>}
        
        <button 
          className="btn btn-dark mt-auto w-100" 
          onClick={handleComprar}
          disabled={!stocked}
        >
          {stocked ? 'Añadir al carrito' : 'Sin stock'}
        </button>
      </div>
    </div>
  );
}
