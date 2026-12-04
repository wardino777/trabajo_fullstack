'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchProductosBackend } from '@/services/database';

export default function HomePage() {
  const [productos, setProductos] = useState<any[]>([]);

  useEffect(() => {
    fetchProductosBackend().then((lista) => setProductos(lista.slice(0, 8)));
  }, []);

  return (
    <div>
      <div className="bg-dark text-white text-center py-5 mb-5 shadow">
        <div className="container py-5">
          <h1 className="display-3 fw-bold text-warning">Supermercado Online</h1>
          <p className="lead text-light mt-3">Encuentra productos frescos: Frutas, Verduras, Carnes y Lácteos con despacho rápido.</p>
          <div className="mt-4">
            <Link href="/productos" className="btn btn-primary btn-lg fw-bold px-5 me-3">
              Ver Catálogo Completo
            </Link>
            <Link href="/categorias" className="btn btn-outline-light btn-lg fw-bold px-4">
              Explorar Categorías
            </Link>
          </div>
        </div>
      </div>

      <div className="container my-4">
        <h2 className="fw-bold mb-4 text-center">Nuestras Secciones</h2>
        <div className="row g-4 mb-5">
          <div className="col-md-3">
            <div className="card text-white bg-primary shadow-sm border-0 p-4 text-center">
              <h4 className="fw-bold">Frutas</h4>
              <Link href="/categorias" className="btn btn-light text-primary fw-bold mt-3">Ver Frutas</Link>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-white bg-success shadow-sm border-0 p-4 text-center">
              <h4 className="fw-bold">Verduras</h4>
              <Link href="/categorias" className="btn btn-light text-success fw-bold mt-3">Ver Verduras</Link>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-white bg-danger shadow-sm border-0 p-4 text-center">
              <h4 className="fw-bold">Carnes</h4>
              <Link href="/categorias" className="btn btn-light text-danger fw-bold mt-3">Ver Carnes</Link>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-white bg-warning shadow-sm border-0 p-4 text-center">
              <h4 className="fw-bold">Lácteos</h4>
              <Link href="/categorias" className="btn btn-dark text-white fw-bold mt-3">Ver Lácteos</Link>
            </div>
          </div>
        </div>

        <h2 className="fw-bold mb-4 text-center">Productos Destacados</h2>
        <div className="row g-4 mb-5">
          {productos.map((p: any) => (
            <div key={p.id} className="col-md-3">
              <div className="card h-100 shadow-sm text-center border-0 bg-light overflow-hidden">
                <img
                  src={`/imagenes_productos/${p.image_name || 'sin-foto.png'}`}
                  alt={p.name}
                  className="card-img-top"
                  style={{ height: '200px', objectFit: 'cover' }}
                />
                <div className="card-body d-flex flex-column">
                  <h5 className="fw-bold">{p.name}</h5>
                  <p className="text-success fw-bold fs-4 my-2">{p.price}</p>
                  <span className="badge bg-secondary mb-3 align-self-center">{p.category}</span>
                  <Link href={`/productos/${p.id}`} className="btn btn-dark btn-sm mt-auto fw-bold">
                    Ver detalle
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}