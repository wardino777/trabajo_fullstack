'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { fetchUsuariosBackend, fetchHistorialComprasUsuario } from '@/services/database';

export default function AdminUsuariosPage() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [historial, setHistorial] = useState<any[] | null>(null);
  const [usuarioActivo, setUsuarioActivo] = useState<any>(null);

  useEffect(() => {
    fetchUsuariosBackend().then(setUsuarios).catch(() => setUsuarios([]));
  }, []);

  const verHistorial = async (u: any) => {
    setUsuarioActivo(u);
    const compras = await fetchHistorialComprasUsuario(u.email);
    setHistorial(compras);
  };

  return (
    <div className="container my-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Usuarios Registrados e Historial de Compras</h2>
        <Link href="/admin/dashboard" className="btn btn-outline-dark fw-bold">&larr; Volver al Dashboard</Link>
      </div>

      {historial && usuarioActivo && (
        <div className="card shadow border-info p-4 mb-4 bg-white">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">
              Historial de Compras: {usuarioActivo.nombre} {usuarioActivo.apellidos} ({usuarioActivo.email})
            </h5>
            <button className="btn btn-sm btn-outline-secondary fw-bold" onClick={() => setHistorial(null)}>Cerrar ✕</button>
          </div>
          {historial.length === 0 ? (
            <p className="text-muted mb-0">Este usuario aún no registra compras.</p>
          ) : (
            <ul className="list-group">
              {historial.map((h) => (
                <li key={h.id} className="list-group-item d-flex justify-content-between">
                  <span>
                    <strong>{h.numeroBoleta || h.numeroOrden}</strong> — {new Date(h.fecha).toLocaleDateString('es-CL')} ({h.items?.length} productos)
                  </span>
                  <span className="text-success fw-bold">${h.total?.toLocaleString('es-CL')}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="table-responsive card shadow-sm border-0">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Comuna</th>
              <th>Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td className="fw-bold">{u.nombre} {u.apellidos}</td>
                <td>{u.email}</td>
                <td>{u.comuna}</td>
                <td>
                  <span
                    className={`badge ${
                      u.rol === 'ADMIN'
                        ? 'bg-danger'
                        : u.rol === 'VENDEDOR'
                        ? 'bg-warning text-dark'
                        : 'bg-primary'
                    }`}
                  >
                    {u.rol}
                  </span>
                </td>
                <td>
                  <button className="btn btn-sm btn-info text-white fw-bold" onClick={() => verHistorial(u)}>
                    📦 Historial de Compras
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