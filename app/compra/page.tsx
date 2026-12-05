'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { obtenerCarrito, enviarOrdenBackend, obtenerUsuarioSesion } from '@/services/database';
import Link from 'next/link';

export default function CheckoutPage() {
  const router = useRouter();
  const [carrito, setCarrito] = useState<any[]>([]);
  const [procesando, setProcesando] = useState(false);
  const [form, setForm] = useState({
    nombre: '',
    apellidos: '',
    correo: '',
    calle: '',
    departamento: '',
    region: 'Región Metropolitana de Santiago',
    comuna: 'Maipú',
    indicaciones: '',
  });

  useEffect(() => {
    setCarrito(obtenerCarrito());
    // Autocompletado automático si el usuario inició sesión (Nota Figura 6)
    const sesion = obtenerUsuarioSesion();
    if (sesion) {
      setForm((prev) => ({
        ...prev,
        nombre: sesion.nombre || '',
        apellidos: sesion.apellidos || '',
        correo: sesion.email || '',
        calle: sesion.direccion || '',
        region: sesion.region || 'Región Metropolitana de Santiago',
        comuna: sesion.comuna || 'Maipú',
      }));
    }
  }, []);

  const parsearPrecioAEntero = (precioStr: string) => {
    if (!precioStr) return 0;
    const limpio = String(precioStr).replace('$', '').replace(/\./g, '').trim();
    const numero = parseInt(limpio, 10);
    return isNaN(numero) ? 0 : numero;
  };

  const total = carrito.reduce((acc, item) => {
    return acc + parsearPrecioAEntero(item.price) * (item.cantidad || 1);
  }, 0);

  const handlePagar = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcesando(true);
    try {
      const boletaCreada = await enviarOrdenBackend(form, carrito, total, 'PAGADO');
      localStorage.setItem('ultima_boleta', JSON.stringify(boletaCreada));
      localStorage.removeItem('mi_tienda_carrito');
      router.push('/compra/exito');
    } catch (error: any) {
      localStorage.setItem('error_compra', JSON.stringify({
        mensaje: error.message || 'No se pudo realizar el pago.',
        datos: form,
        items: carrito,
        total,
      }));
      router.push('/compra/error');
    } finally {
      setProcesando(false);
    }
  };

  if (carrito.length === 0) {
    return (
      <div className="container my-5 text-center py-5">
        <h3 className="fw-bold text-muted mb-4">No hay productos para procesar en la compra</h3>
        <Link href="/productos" className="btn btn-primary fw-bold">Volver al catálogo</Link>
      </div>
    );
  }

  return (
    <div className="container my-5" style={{ maxWidth: '900px' }}>
      <h2 className="text-center fw-bold mb-4">Carrito de compra</h2>
      <p className="text-center text-muted mb-4">Completa la siguiente información para finalizar tu pedido.</p>

      <div className="card shadow-sm border-0 p-4 mb-5 bg-white">
        <div className="d-flex justify-content-between align-items-center mb-3 bg-primary text-white p-3 rounded">
          <h5 className="mb-0 fw-bold">Detalle del Carrito</h5>
          <span className="fs-5 fw-bold">Total a pagar: ${total.toLocaleString('es-CL')}</span>
        </div>

        <div className="table-responsive">
          <table className="table align-middle">
            <thead className="table-light">
              <tr>
                <th>Imagen</th>
                <th>Nombre</th>
                <th>Precio</th>
                <th>Cantidad</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {carrito.map((item, index) => {
                const pUnitario = parsearPrecioAEntero(item.price);
                const cantidad = item.cantidad || 1;
                return (
                  <tr key={index}>
                    <td>
                      <img
                        src={`/imagenes_productos/${item.image_name || 'sin-foto.png'}`}
                        alt={item.name}
                        style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '4px' }}
                      />
                    </td>
                    <td className="fw-bold">{item.name}</td>
                    <td>{item.price}</td>
                    <td>{cantidad}</td>
                    <td className="text-success fw-bold">${(pUnitario * cantidad).toLocaleString('es-CL')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card shadow-sm border-0 p-4 bg-light">
        <form onSubmit={handlePagar}>
          <h4 className="fw-bold mb-3 border-bottom pb-2">Información del cliente</h4>
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label className="form-label small text-muted fw-bold">Nombre</label>
              <input type="text" className="form-control" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label small text-muted fw-bold">Apellidos</label>
              <input type="text" className="form-control" value={form.apellidos} onChange={(e) => setForm({ ...form, apellidos: e.target.value })} required />
            </div>
            <div className="col-12">
              <label className="form-label small text-muted fw-bold">Correo Electrónico</label>
              <input type="email" className="form-control" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} required />
            </div>
          </div>

          <h4 className="fw-bold mb-3 border-bottom pb-2">Dirección de entrega de los productos</h4>
          <div className="row g-3 mb-4">
            <div className="col-md-8">
              <label className="form-label small text-muted fw-bold">Calle</label>
              <input type="text" className="form-control" value={form.calle} onChange={(e) => setForm({ ...form, calle: e.target.value })} required />
            </div>
            <div className="col-md-4">
              <label className="form-label small text-muted fw-bold">Departamento (opcional)</label>
              <input type="text" className="form-control" value={form.departamento} onChange={(e) => setForm({ ...form, departamento: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small text-muted fw-bold">Región</label>
              <select className="form-select" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} required>
                <option value="Región Metropolitana de Santiago">Región Metropolitana de Santiago</option>
                <option value="Región de Valparaíso">Región de Valparaíso</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label small text-muted fw-bold">Comuna</label>
              <input type="text" className="form-control" value={form.comuna} onChange={(e) => setForm({ ...form, comuna: e.target.value })} required />
            </div>
            <div className="col-12">
              <label className="form-label small text-muted fw-bold">Indicaciones para la entrega (opcional)</label>
              <textarea className="form-control" rows={2} value={form.indicaciones} onChange={(e) => setForm({ ...form, indicaciones: e.target.value })}></textarea>
            </div>
          </div>

          <button type="submit" disabled={procesando} className="btn btn-success btn-lg w-100 fw-bold py-3 shadow">
            {procesando ? 'Procesando boleta...' : `Pagar ahora $${total.toLocaleString('es-CL')}`}
          </button>
        </form>
      </div>
    </div>
  );
}