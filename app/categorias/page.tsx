'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  fetchCategoriasBackend,
  fetchProductosBackend,
  agregarAlCarrito,
} from '@/services/database';

function CategoriasContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [categorias, setCategorias] = useState<any[]>([]);
  const [productos, setProductos] = useState<any[]>([]);
  const [categoriaActiva, setCategoriaActiva] = useState<string>('Todas');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const catUrl = searchParams.get('cat');
    if (catUrl) setCategoriaActiva(catUrl);
  }, [searchParams]);

  useEffect(() => {
    async function cargar() {
      try {
        const [cats, prods] = await Promise.all([
          fetchCategoriasBackend(),
          fetchProductosBackend(),
        ]);
        setCategorias(cats);
        setProductos(prods);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  const productosFiltrados =
    categoriaActiva === 'Todas'
      ? productos
      : productos.filter(
          (p) => String(p.category || '').toLowerCase() === categoriaActiva.toLowerCase()
        );

  const handleAgregar = (prod: any) => {
    agregarAlCarrito(prod);
    alert(`¡${prod.name} añadido al carrito!`);
    router.push('/carrito');
  };

  return (
    <div className="container my-5">
      <div className="text-center mb-4">
        <h2 className="fw-bold display-5">Categorías de Productos</h2>
        <p className="text-muted fs-5">Selecciona una categoría para explorar los productos disponibles.</p>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <button
            type="button"
            onClick={() => setCategoriaActiva('Todas')}
            className={`card w-100 h-100 p-3 text-center border-2 shadow-sm ${
              categoriaActiva === 'Todas' ? 'border-primary bg-primary text-white' : 'bg-white'
            }`}
          >
            <div className="fs-2 mb-1">🏪</div>
            <h5 className="fw-bold mb-1">Todas</h5>
            <small className={categoriaActiva === 'Todas' ? 'text-white-50' : 'text-muted'}>
              {productos.length} productos
            </small>
          </button>
        </div>

        {categorias.map((c) => {
          const activa = categoriaActiva.toLowerCase() === String(c.nombre).toLowerCase();
          return (
            <div key={c.id} className="col-6 col-md-3">
              <button
                type="button"
                onClick={() => setCategoriaActiva(c.nombre)}
                className={`card w-100 h-100 p-3 text-center border-2 shadow-sm ${
                  activa ? 'border-success bg-success text-white' : 'bg-white'
                }`}
              >
                <div className="fs-2 mb-1">{c.icono || '🛒'}</div>
                <h5 className="fw-bold mb-1">{c.nombre}</h5>
                <small className={activa ? 'text-white-50' : 'text-muted'}>
                  {c.descripcion || 'Ver productos'}
                </small>
              </button>
            </div>
          );
        })}
      </div>

      <h4 className="fw-bold mb-3 border-bottom pb-2">
        Mostrando: <span className="text-success">{categoriaActiva}</span> ({productosFiltrados.length})
      </h4>

      {cargando ? (
        <p className="text-center text-muted py-4">Cargando categorías y productos...</p>
      ) : productosFiltrados.length === 0 ? (
        <div className="alert alert-light border text-center py-4">
          No hay productos registrados en la categoría <strong>{categoriaActiva}</strong> todavía.
        </div>
      ) : (
        <div className="row g-4">
          {productosFiltrados.map((p: any) => (
            <div key={p.id} className="col-md-3">
              <div className="card h-100 shadow-sm text-center border-0 bg-light overflow-hidden">
                <img
                  src={`/imagenes_productos/${p.image_name || 'sin-foto.png'}`}
                  alt={p.name}
                  className="card-img-top"
                  style={{ height: '180px', objectFit: 'cover' }}
                />
                <div className="card-body d-flex flex-column p-3">
                  <span className="badge bg-secondary mb-2 align-self-center">{p.category}</span>
                  <h5 className="fw-bold mb-1">{p.name}</h5>
                  <p className="text-success fw-bold fs-4 my-2">{p.price}</p>
                  <div className="mt-auto d-flex gap-2">
                    <Link href={`/productos/${p.id}`} className="btn btn-outline-dark w-50 fw-bold btn-sm">
                      Detalle
                    </Link>
                    <button
                      className="btn btn-dark w-50 fw-bold btn-sm"
                      disabled={!p.stocked}
                      onClick={() => handleAgregar(p)}
                    >
                      {p.stocked ? 'Añadir' : 'Agotado'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CategoriasPublicasPage() {
  return (
    <Suspense fallback={<div className="container my-5 text-center">Cargando categorías...</div>}>
      <CategoriasContent />
    </Suspense>
  );
}