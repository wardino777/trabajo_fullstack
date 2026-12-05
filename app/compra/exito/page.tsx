'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

export default function CompraExitoPage() {
  const [boleta, setBoleta] = useState<any>(null);

  useEffect(() => {
    const raw = localStorage.getItem('ultima_boleta');
    if (raw) setBoleta(JSON.parse(raw));
  }, []);

  if (!boleta) {
    return (
      <div className="container my-5 text-center">
        <h3>Compra realizada con éxito</h3>
        <Link href="/" className="btn btn-primary mt-3">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <div className="container my-5" style={{ maxWidth: '850px' }}>
      <div className="card shadow border-success p-4">
        <div className="alert alert-success fw-bold">
          Se ha realizado la compra. Boleta N° {boleta.numeroBoleta}
        </div>

        <h5 className="fw-bold mt-2">Datos del Cliente y Entrega</h5>
        <p className="mb-1"><strong>Cliente:</strong> {boleta.nombre} {boleta.apellidos} ({boleta.correo})</p>
        <p className="mb-3"><strong>Dirección:</strong> {boleta.calle} {boleta.departamento}, {boleta.comuna}, {boleta.region}</p>

        <table className="table table-bordered align-middle">
          <thead className="table-light">
            <tr>
              <th>Producto</th>
              <th>Precio</th>
              <th>Cantidad</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {boleta.items?.map((item: any, i: number) => (
              <tr key={i}>
                <td>{item.nombreProducto}</td>
                <td>${item.precioUnitario?.toLocaleString('es-CL')}</td>
                <td>{item.cantidad}</td>
                <td className="fw-bold">${item.subtotal?.toLocaleString('es-CL')}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="d-flex justify-content-between align-items-center mt-3">
          <h4 className="fw-bold text-success mb-0">Total pagado: ${boleta.total?.toLocaleString('es-CL')}</h4>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-danger fw-bold" onClick={() => window.print()}>
              Imprimir boleta en PDF
            </button>
            <Link href="/" className="btn btn-primary fw-bold">Seguir comprando</Link>
          </div>
        </div>
      </div>
    </div>
  );
}