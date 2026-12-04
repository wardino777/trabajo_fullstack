'use client';

import React, { useState, useEffect } from 'react';
import { fetchBoletasBackend } from '@/services/database';

export default function AdminOrdenesPage() {
  const [boletas, setBoletas] = useState<any[]>([]);
  const [boletaSeleccionada, setBoletaSeleccionada] = useState<any>(null);

  useEffect(() => {
    fetchBoletasBackend().then(setBoletas).catch(() => setBoletas([]));
  }, []);

  return (
    <div>
      <h2 className="fw-bold mb-4">Gestión de Órdenes y Boletas</h2>

      {boletaSeleccionada && (
        <div className="card shadow border-primary mb-5 p-4 bg-white">
          <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
            <div>
              <h4 className="fw-bold text-primary mb-0">Boleta Electrónica: {boletaSeleccionada.numeroBoleta}</h4>
              <small className="text-muted">Fecha: {new Date(boletaSeleccionada.fecha).toLocaleString('es-CL')}</small>
            </div>
            <button className="btn btn-sm btn-outline-secondary fw-bold" onClick={() => setBoletaSeleccionada(null)}>
              Cerrar Boleta
            </button>
          </div>

          <div className="row mb-3">
            <div className="col-md-6">
              <p className="mb-1"><strong>Cliente:</strong> {boletaSeleccionada.nombre} {boletaSeleccionada.apellidos}</p>
              <p className="mb-1"><strong>Correo:</strong> {boletaSeleccionada.correo}</p>
            </div>
            <div className="col-md-6">
              <p className="mb-1"><strong>Dirección:</strong> {boletaSeleccionada.calle} {boletaSeleccionada.departamento}</p>
              <p className="mb-1"><strong>Comuna / Región:</strong> {boletaSeleccionada.comuna}, {boletaSeleccionada.region}</p>
            </div>
          </div>

          <table className="table table-sm table-bordered">
            <thead className="table-light">
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio Unit.</th>
                <th>Cant.</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {boletaSeleccionada.items?.map((item: any, idx: number) => (
                <tr key={idx}>
                  <td>{item.nombreProducto}</td>
                  <td>{item.categoriaProducto}</td>
                  <td>${item.precioUnitario?.toLocaleString('es-CL')}</td>
                  <td>{item.cantidad}</td>
                  <td className="fw-bold">${item.subtotal?.toLocaleString('es-CL')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-end">
            <h4 className="fw-bold text-success">Total Pagado: ${boletaSeleccionada.total?.toLocaleString('es-CL')}</h4>
          </div>
        </div>
      )}

      <div className="table-responsive card shadow-sm border-0">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>N° Boleta</th>
              <th>Cliente</th>
              <th>Comuna</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {boletas.map((b) => (
              <tr key={b.id}>
                <td className="fw-bold">{b.numeroBoleta}</td>
                <td>{b.nombre} {b.apellidos}<br /><small className="text-muted">{b.correo}</small></td>
                <td>{b.comuna}</td>
                <td className="text-success fw-bold">${b.total?.toLocaleString('es-CL')}</td>
                <td><span className="badge bg-success">{b.estado}</span></td>
                <td>
                  <button className="btn btn-sm btn-primary fw-bold" onClick={() => setBoletaSeleccionada(b)}>
                    Mostrar Boleta
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}