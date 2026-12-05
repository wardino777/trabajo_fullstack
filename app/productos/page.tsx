'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { fetchProductosBackend, agregarAlCarrito } from '@/services/database';

export default function ProductosPage() {
  const router = useRouter();
  const [productos, setProductos] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    fetchProductosBackend()
      .then(setProductos)
      .finally(() => setCargando(false));
  }, []);

  const handleAgregar = (prod: any) => {
    agregarAlCarrito(prod);
    alert(`¡${prod.name} añadido al carrito!`);
    router.push('/carrito');
  };

  return (
    <div className="container my-5">
      <div className="text-center mb-5">
        <h2 className="fw-bold display-5">Catálogo de Productos</h2>
        <p className="text-muted fs-5">Explora nuestra selección completa de abarrotes, frescos y carnes con despacho a domicilio.</p>
      </div>

      {cargando ? (
        <p className="text-center text-muted py-5">Cargando catálogo...</p>
      ) : (
        <div className="row g-4">
          {productos.map((p: any) => (
            <div key={p.id} className="col-md-3">
              <div className="card h-100 shadow-sm text-center border-0 bg-light overflow-hidden">
                <img
                  src={`/imagenes_productos/${p.image_name || 'sin-foto.png'}`}
                  alt={p.name}
                  className="card-img-top"
                  style={{ height: '200px', objectFit: 'cover' }}
                />
                <div className="card-body d-flex flex-column p-4">
                  <span className="badge bg-secondary mb-2 align-self-center">{p.category}</span>
                  <h5 className="fw-bold mb-2">{p.name}</h5>
                  <p className="text-muted small mb-3" style={{ minHeight: '40px' }}>
                    {p.description || 'Producto fresco de la mejor calidad para tu hogar.'}
                  </p>
                  <p className="text-success fw-bold fs-3 mb-4">{p.price}</p>
                  <div className="mt-auto d-flex gap-2">
                    <Link href={`/productos/${p.id}`} className="btn btn-outline-dark w-50 fw-bold">
                      Detalle
                    </Link>
                    <button
                      className="btn btn-dark w-50 fw-bold"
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