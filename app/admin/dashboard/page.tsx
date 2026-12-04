'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  fetchDashboardBackend,
  fetchBoletasBackend,
  fetchMensajesContactoBackend,
  obtenerProductos,
} from '@/services/database';

export default function AdminDashboardPage() {
  const [metricas, setMetricas] = useState({
    totalCompras: 0,
    ingresosTotales: 0,
    totalProductos: 0,
    inventarioActual: 0,
    productosCriticos: 0,
    totalUsuarios: 0,
    clientesActivos: 0,
    mensajesSinLeer: 0,
  });
  const [boletasRecientes, setBoletasRecientes] = useState<any[]>([]);
  const [mensajesContacto, setMensajesContacto] = useState<any[]>([]);
  const [conectadoBackend, setConectadoBackend] = useState(false);

  useEffect(() => {
    async function cargarDatos() {
      try {
        const [resumen, boletas, mensajes] = await Promise.all([
          fetchDashboardBackend(),
          fetchBoletasBackend(),
          fetchMensajesContactoBackend(),
        ]);
        setMetricas(resumen);
        setBoletasRecientes(boletas.slice(0, 5));
        setMensajesContacto(mensajes);
        setConectadoBackend(true);
      } catch {
        const prods = obtenerProductos();
        setMetricas((prev) => ({
          ...prev,
          totalProductos: prods.length,
          inventarioActual: prods.length * 25,
        }));
        setConectadoBackend(false);
      }
    }
    cargarDatos();
  }, []);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
        <div>
          <h2 className="fw-bold mb-0">Dashboard</h2>
          <p className="text-muted mb-0">Resumen de las actividades diarias del sistema</p>
        </div>
        <span className={`badge ${conectadoBackend ? 'bg-success' : 'bg-secondary'} fs-6 px-3 py-2`}>
          {conectadoBackend ? 'API Spring Boot Conectada' : 'Modo Local'}
        </span>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="card text-white bg-primary shadow-sm border-0 p-3 h-100">
            <h6 className="text-uppercase fw-bold">Compras / Boletas</h6>
            <h2 className="fw-bold display-6 my-2">{metricas.totalCompras}</h2>
            <p className="mb-0 small">Ingresos: ${metricas.ingresosTotales.toLocaleString('es-CL')}</p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-white bg-success shadow-sm border-0 p-3 h-100">
            <h6 className="text-uppercase fw-bold">Productos</h6>
            <h2 className="fw-bold display-6 my-2">{metricas.totalProductos}</h2>
            <p className="mb-0 small">
              Stock: {metricas.inventarioActual} | Críticos: {metricas.productosCriticos}
            </p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-dark bg-warning shadow-sm border-0 p-3 h-100">
            <h6 className="text-uppercase fw-bold">Usuarios</h6>
            <h2 className="fw-bold display-6 my-2">{metricas.totalUsuarios}</h2>
            <p className="mb-0 small">Activos: {metricas.clientesActivos}</p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-white bg-info shadow-sm border-0 p-3 h-100">
            <h6 className="text-uppercase fw-bold">Mensajes Contacto</h6>
            <h2 className="fw-bold display-6 my-2">{mensajesContacto.length}</h2>
            <p className="mb-0 small">Sin leer: {metricas.mensajesSinLeer}</p>
          </div>
        </div>
      </div>

      <h4 className="fw-bold mb-3">Accesos del Sistema</h4>
      <div className="row g-3 mb-5">
        {[
          { titulo: 'Dashboard', desc: 'Visión general de métricas y estadísticas clave.', color: 'text-primary', href: '/admin/dashboard' },
          { titulo: 'Órdenes / Boletas', desc: 'Gestión y seguimiento de boletas emitidas.', color: 'text-success', href: '/admin/ordenes' },
          { titulo: 'Productos', desc: 'Administrar inventario, ofertas y productos críticos.', color: 'text-dark', href: '/admin/productos' },
          { titulo: 'Categorías', desc: 'Organizar productos en categorías.', color: 'text-secondary', href: '/admin/categorias' },
          { titulo: 'Usuarios', desc: 'Gestión de cuentas, roles e historial de compras.', color: 'text-info', href: '/admin/usuarios' },
          { titulo: 'Tienda Pública', desc: 'Visualiza tu tienda en tiempo real.', color: 'text-primary', href: '/' },
        ].map((item, idx) => (
          <div key={idx} className="col-md-4">
            <Link href={item.href} className="text-decoration-none">
              <div className="card shadow-sm border-0 p-3 text-center h-100">
                <h5 className={`fw-bold ${item.color}`}>{item.titulo}</h5>
                <p className="text-muted small mb-0">{item.desc}</p>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {boletasRecientes.length > 0 && (
        <div className="card shadow-sm border-0 p-4 bg-white mb-4">
          <h5 className="fw-bold mb-3">Últimas Boletas Registradas</h5>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>N° Boleta</th>
                  <th>Cliente</th>
                  <th>Comuna</th>
                  <th>Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {boletasRecientes.map((b) => (
                  <tr key={b.id}>
                    <td className="fw-bold">{b.numeroBoleta}</td>
                    <td>{b.nombre} {b.apellidos} ({b.correo})</td>
                    <td>{b.comuna}</td>
                    <td className="text-success fw-bold">${b.total?.toLocaleString('es-CL')}</td>
                    <td><span className="badge bg-success">{b.estado}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card shadow-sm border-0 p-4 bg-white">
        <h5 className="fw-bold mb-3">Mensajes de Contacto Recibidos</h5>
        {mensajesContacto.length === 0 ? (
          <p className="text-muted mb-0">No se han recibido mensajes desde el formulario de contacto todavía.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Fecha</th>
                  <th>Remitente</th>
                  <th>Asunto</th>
                  <th>Mensaje</th>
                </tr>
              </thead>
              <tbody>
                {mensajesContacto.map((m) => (
                  <tr key={m.id}>
                    <td className="small text-muted">
                      {m.fechaEnvio ? new Date(m.fechaEnvio).toLocaleString('es-CL') : '-'}
                    </td>
                    <td>
                      <strong>{m.nombre}</strong>
                      <br />
                      <small className="text-muted">{m.correo}</small>
                    </td>
                    <td className="fw-bold">{m.asunto}</td>
                    <td>{m.mensaje}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}