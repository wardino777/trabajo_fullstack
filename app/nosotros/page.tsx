'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const CODIGO_KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

export default function NosotrosPage() {
  const router = useRouter();
  const [desbloqueado, setDesbloqueado] = useState(false);

  useEffect(() => {
    let historialTeclas: string[] = [];

    const manejarTecla = (e: KeyboardEvent) => {
      const tecla = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      historialTeclas = [...historialTeclas, tecla].slice(-CODIGO_KONAMI.length);

      if (
        historialTeclas.length === CODIGO_KONAMI.length &&
        historialTeclas.every((val, idx) => val === CODIGO_KONAMI[idx])
      ) {
        setDesbloqueado(true);
      }
    };

    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, []);

  return (
    <div className="container my-5 position-relative" style={{ maxWidth: '1000px' }}>
      <div className="text-center mb-5">
        <span className="badge bg-success px-3 py-2 mb-2">Frescura y Calidad Garantizada</span>
        <h1 className="fw-bold display-5">Sobre Nosotros</h1>
        <p className="fs-5 text-muted mx-auto" style={{ maxWidth: '750px' }}>
          Somos un supermercado online enfocado en llevar frutas, verduras, carnes seleccionadas y lácteos frescos directamente desde nuestros proveedores hasta la puerta de tu hogar.
        </p>
      </div>

      <div className="row g-4 mb-5">
        <div className="col-md-6">
          <div className="card h-100 shadow-sm border-0 p-4 bg-white">
            <h4 className="fw-bold text-primary mb-3">Nuestra Misión</h4>
            <p className="text-muted mb-0 lh-lg">
              Facilitar el abastecimiento diario de las familias mediante una plataforma rápida, transparente y segura, ofreciendo alimentos frescos de primera selección con control estricto de stock y precios justos.
            </p>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card h-100 shadow-sm border-0 p-4 bg-white">
            <h4 className="fw-bold text-success mb-3">Nuestra Visión</h4>
            <p className="text-muted mb-0 lh-lg">
              Consolidarnos como la tienda digital de referencia en abastecimiento fresco en la Región Metropolitana, destacando por la puntualidad en cada entrega y una experiencia de compra simple desde cualquier dispositivo.
            </p>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0 p-4 bg-light mb-5">
        <h4 className="fw-bold text-center mb-4">¿Por qué elegirnos?</h4>
        <div className="row g-4 text-center">
          <div className="col-md-4">
            <div className="fs-2 mb-2">🥬</div>
            <h6 className="fw-bold">Selección Diaria</h6>
            <p className="small text-muted mb-0">
              Revisamos lote a lote la frescura de nuestras frutas, hortalizas y cortes de carne antes de cada despacho.
            </p>
          </div>
          <div className="col-md-4">
            <div className="fs-2 mb-2">🚚</div>
            <h6 className="fw-bold">Despacho Ágil</h6>
            <p className="small text-muted mb-0">
              Cobertura en comunas de Santiago con seguimiento por boleta electrónica y confirmación inmediata.
            </p>
          </div>
          <div className="col-md-4">
            <div className="fs-2 mb-2">🔒</div>
            <h6 className="fw-bold">Compra Segura</h6>
            <p className="small text-muted mb-0">
              Stock actualizado en tiempo real para que nunca pagues por un producto sin disponibilidad.
            </p>
          </div>
        </div>
      </div>

      <div className="text-center">
        <Link href="/productos" className="btn btn-success btn-lg fw-bold px-4 me-3">
          Explorar Catálogo
        </Link>
        <Link href="/contacto" className="btn btn-outline-dark btn-lg fw-bold px-4">
          Contáctanos
        </Link>
      </div>

    
      {desbloqueado && (
        <button
          type="button"
          onClick={() => router.push('/pato')}
          aria-label="."
          style={{
            position: 'fixed',
            bottom: '6px',
            right: '8px',
            background: 'transparent',
            border: 'none',
            padding: '2px 4px',
            fontSize: '10px',
            lineHeight: 1,
            color: '#adb5bd',
            opacity: 0.12,
            cursor: 'default',
            zIndex: 1050,
            userSelect: 'none',
          }}
        >
          🦆
        </button>
      )}
    </div>
  );
}