'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loginBackend, obtenerUsuarioSesion, cerrarSesion } from '@/services/database';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@duocuc.cl');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [sesionActual, setSesionActual] = useState<any>(null);

  useEffect(() => {
    setSesionActual(obtenerUsuarioSesion());
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const data = await loginBackend(email, password);
      if (data.usuario.rol === 'ADMIN') {
        router.push('/admin/dashboard');
      } else if (data.usuario.rol === 'VENDEDOR') {
        router.push('/admin/productos');
      } else {
        router.push('/');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="container my-5" style={{ maxWidth: '480px' }}>
      <div className="card shadow border-0 p-4">
        <h3 className="fw-bold text-center mb-3">Iniciar Sesión</h3>

        {sesionActual && (
          <div className="alert alert-info d-flex justify-content-between align-items-center py-2">
            <span>Sesión activa: <strong>{sesionActual.nombre}</strong> ({sesionActual.rol})</span>
            <button className="btn btn-sm btn-outline-danger" onClick={() => { cerrarSesion(); setSesionActual(null); }}>
              Salir
            </button>
          </div>
        )}

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label fw-bold small">Correo Electrónico</label>
            <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="mb-4">
            <label className="form-label fw-bold small">Contraseña</label>
            <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary w-100 fw-bold py-2 mb-3">Ingresar</button>
        </form>

        <div className="text-center mb-3">
          <span className="small text-muted">¿No tienes cuenta? </span>
          <Link href="/registro" className="small fw-bold text-success text-decoration-none">
            Regístrate aquí
          </Link>
        </div>

        <div className="border-top pt-3">
          <p className="small text-muted fw-bold mb-2">Accesos rápidos de prueba (Roles):</p>
          <div className="d-flex gap-2 flex-wrap">
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => { setEmail('admin@duocuc.cl'); setPassword('admin123'); }}>
              Admin
            </button>
            <button type="button" className="btn btn-sm btn-outline-warning text-dark" onClick={() => { setEmail('vendedor@duocuc.cl'); setPassword('vendedor123'); }}>
              Vendedor
            </button>
            <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => { setEmail('ignacio@duocuc.cl'); setPassword('123456'); }}>
              Cliente
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}