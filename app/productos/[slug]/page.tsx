'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { fetchProductoPorIdBackend, agregarAlCarrito } from '@/services/database';

function ProductoDetalleContent() {
  const params = useParams();
  const id = params?.id || params?.slug;
  const router = useRouter();
  const [producto, setProducto] = useState<any>(null);

  useEffect(() => {
    if (id) {
      fetchProductoPorIdBackend(id as string).then(setProducto);
    }
  }, [id]);

  if (!producto) {
    return (
      <div className="container my-5 text-center py-5">
        <h3 className="fw-bold text-muted">Buscando producto...</h3>
        <Link href="/productos" className="btn btn-primary mt-3 fw-bold">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const handleAgregarCarrito = () => {
    agregarAlCarrito(producto);
    alert(`¡${producto.name} añadido al carrito!`);
    setTimeout(() => {
      router.push('/carrito');
    }, 100);
  };

  return (
    <div className="container my-5" style={{ maxWidth: '1000px' }}>
      <Link href="/productos" className="btn btn-outline-dark mb-4 fw-bold">
        &larr; Volver al catálogo
      </Link>
      <div className="card shadow-lg border-0 overflow-hidden bg-white">
        <div className="row g-0">
          <div className="col-md-6 bg-light d-flex align-items-center justify-content-center p-5 border-end">
            <img
              src={`/imagenes_productos/${producto.image_name || 'sin-foto.png'}`}
              alt={producto.name}
              className="img-fluid rounded shadow-sm"
              style={{ maxHeight: '450px', objectFit: 'cover' }}
            />
          </div>
          <div className="col-md-6">
            <div className="card-body p-5 d-flex flex-column h-100">
              <div className="mb-2">
                <span className="badge bg-secondary fs-6 px-3 py-2">{producto.category}</span>
                {producto.stocked ? (
                  <span className="badge bg-success ms-2 fs-6 px-3 py-2">En Stock</span>
                ) : (
                  <span className="badge bg-danger ms-2 fs-6 px-3 py-2">Agotado</span>
                )}
              </div>
              <h2 className="fw-bold mt-3 mb-2 display-6">{producto.name}</h2>
              <p className="text-success fw-bold display-4 mb-4">{producto.price}</p>
              <h5 className="fw-bold border-bottom pb-2 mb-3">Descripción del producto</h5>
              <p className="text-muted fs-5 mb-4 lh-lg">
                {producto.description || 'Producto fresco de la mejor calidad, seleccionado especialmente para ti y tu familia.'}
              </p>
              <div className="alert alert-info py-3 mb-5 border-0 shadow-sm">
                <span className="fw-bold">Despacho rápido disponible</span> para tu comuna.
              </div>
              <button
                className="btn btn-dark btn-lg w-100 mt-auto fw-bold py-3 shadow"
                onClick={handleAgregarCarrito}
                disabled={!producto.stocked}
              >
                {producto.stocked ? 'Añadir al Carrito' : 'Sin Stock'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductoDetallePage() {
  return (
    <Suspense
      fallback={
        <div className="container my-5 text-center py-5">
          <h3 className="fw-bold text-muted">Cargando...</h3>
        </div>
      }
    >
      <ProductoDetalleContent />
    </Suspense>
  );
} 