'use client';

import React, { useEffect, useState } from 'react';
import {
  fetchOfertasBackend,
  fetchOfertasComboBackend,
  agregarAlCarrito,
} from '@/services/database';

export default function OfertasPage() {
  const [combos, setCombos] = useState<any[]>([]);
  const [ofertas, setOfertas] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    Promise.all([fetchOfertasComboBackend(), fetchOfertasBackend()])
      .then(([listaCombos, listaOfertas]) => {
        setCombos(listaCombos);
        setOfertas(listaOfertas);
      })
      .finally(() => setCargando(false));
  }, []);

  const agregarCombo = (combo: any) => {
    agregarAlCarrito({
      id: `combo-${combo.id}`,
      ofertaComboId: combo.id,
      esCombo: true,
      name: `COMBO: ${combo.titulo}`,
      price: `$${Number(combo.precioCombo).toLocaleString('es-CL')}`,
      image_name: combo.imagen || 'sin-foto.png',
    });
    alert(`¡Combo "${combo.titulo}" añadido al carrito!`);
  };

  const agregarProductoOferta = (p: any) => {
    const precioFinal = p.precioOfertaFormateado || p.price;
    agregarAlCarrito({
      ...p,
      id: `${p.id}-oferta`,
      productoId: p.id,
      esOferta: true,
      name: `${p.name} (Oferta)`,
      price: precioFinal,
    });
    alert(`¡${p.name} en oferta añadido al carrito!`);
  };

  return (
    <div className="container my-5">
      <div className="text-center mb-5">
        <h2 className="fw-bold display-5">Ofertas y Packs Especiales</h2>
        <p className="text-muted fs-5">
          Descuentos exclusivos y combos armados válidos comprando desde esta sección.
        </p>
      </div>

      {cargando ? (
        <p className="text-center text-muted py-4">Cargando ofertas...</p>
      ) : (
        <>
          {/* SECCIÓN 1: COMBOS / PACKS LITERALES */}
          {combos.length > 0 && (
            <div className="mb-5">
              <h4 className="fw-bold mb-3 border-bottom pb-2">
                🎁 Packs y Combos de Oferta
              </h4>
              <div className="row g-4">
                {combos.map((c) => (
                  <div key={c.id} className="col-md-4">
                    <div className="card h-100 shadow-sm border-2 border-warning bg-white overflow-hidden">
                      <img
                        src={`/imagenes_productos/${c.imagen || 'sin-foto.png'}`}
                        alt={c.titulo}
                        className="card-img-top"
                        style={{ height: '190px', objectFit: 'cover' }}
                      />
                      <div className="card-body d-flex flex-column p-4">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="badge bg-warning text-dark fw-bold">
                            PACK COMBO
                          </span>
                          {typeof c.stockOferta === 'number' && (
                            <span className="badge bg-dark">
                              Quedan {c.stockOferta}
                            </span>
                          )}
                        </div>

                        <h5 className="fw-bold mb-2">{c.titulo}</h5>
                        {c.descripcion && (
                          <p className="text-muted small mb-2">{c.descripcion}</p>
                        )}

                        <ul className="list-unstyled small bg-light rounded p-2 mb-3">
                          {c.items?.map((it: any, idx: number) => (
                            <li key={idx}>
                              • <strong>{it.cantidad}x</strong> {it.nombreProducto}
                            </li>
                          ))}
                        </ul>

                        <div className="mt-auto">
                          <div className="mb-3">
                            {c.precioNormalTotal && c.precioNormalTotal > c.precioCombo && (
                              <span className="text-decoration-line-through text-muted me-2">
                                ${Number(c.precioNormalTotal).toLocaleString('es-CL')}
                              </span>
                            )}
                            <span className="fw-bold text-success fs-3">
                              ${Number(c.precioCombo).toLocaleString('es-CL')}
                            </span>
                          </div>
                          <button
                            className="btn btn-warning text-dark w-100 fw-bold"
                            disabled={typeof c.stockOferta === 'number' && c.stockOferta <= 0}
                            onClick={() => agregarCombo(c)}
                          >
                            {typeof c.stockOferta === 'number' && c.stockOferta <= 0
                              ? 'Agotado'
                              : 'Añadir Combo al carrito'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECCIÓN 2: PRODUCTOS INDIVIDUALES EN OFERTA */}
          <h4 className="fw-bold mb-3 border-bottom pb-2">
            🏷️ Productos Individuales con Descuento
          </h4>
          {ofertas.length === 0 ? (
            <div className="alert alert-light border text-center py-4">
              No hay productos individuales en oferta en este momento.
            </div>
          ) : (
            <div className="row g-4">
              {ofertas.map((p) => (
                <div key={p.id} className="col-md-3">
                  <div className="card h-100 shadow-sm border-0 bg-light overflow-hidden">
                    <img
                      src={`/imagenes_productos/${p.image_name || 'sin-foto.png'}`}
                      alt={p.name}
                      className="card-img-top"
                      style={{ height: '180px', objectFit: 'cover' }}
                    />
                    <div className="card-body d-flex flex-column p-3">
                      <span className="badge bg-danger mb-2 align-self-start">OFERTA</span>
                      <h5 className="fw-bold">{p.name}</h5>
                      <p className="text-muted small flex-grow-1">{p.description}</p>
                      <div className="mb-3">
                        <span className="text-decoration-line-through text-muted me-2">
                          {p.price}
                        </span>
                        <span className="fw-bold text-success fs-4">
                          {p.precioOfertaFormateado || p.price}
                        </span>
                      </div>
                      <button
                        className="btn btn-success w-100 fw-bold"
                        disabled={!p.stocked}
                        onClick={() => agregarProductoOferta(p)}
                      >
                        {p.stocked ? 'Añadir al carrito' : 'Agotado'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}