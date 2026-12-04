'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { obtenerUsuarioSesion, cerrarSesion } from '@/services/database';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [usuario, setUsuario] = useState<any>(null);
  const [autorizado, setAutorizado] = useState(false);

  useEffect(() => {
    const sesion = obtenerUsuarioSesion();
    if (!sesion || (sesion.rol !== 'ADMIN' && sesion.rol !== 'VENDEDOR')) {
      router.push('/login');
      return;
    }

    // Rutas permitidas para VENDEDOR: Productos, Ofertas/Combos y Órdenes/Boletas
    const rutasSoloAdmin = ['/admin/dashboard', '/admin/categorias', '/admin/usuarios'];
    if (sesion.rol === 'VENDEDOR' && rutasSoloAdmin.includes(pathname)) {
      router.push('/admin/productos');
      return;
    }

    setUsuario(sesion);
    setAutorizado(true);
  }, [pathname, router]);

  const handleLogout = () => {
    cerrarSesion();
    router.push('/login');
  };

  if (!autorizado) {
    return (
      <div className="container my-5 text-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-2 text-muted">Verificando permisos de acceso...</p>
      </div>
    );
  }

  const esAdmin = usuario?.rol === 'ADMIN';

  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      <div className="bg-dark text-white p-3 d-flex flex-column" style={{ width: '250px' }}>
        <div className="mb-4 px-2">
          <h4 className="fw-bold text-warning mb-0">Panel {usuario?.rol}</h4>
          <small className="text-secondary">{usuario?.nombre} {usuario?.apellidos}</small>
        </div>

        <ul className="nav nav-pills flex-column mb-auto">
          {esAdmin && (
            <li className="nav-item mb-1">
              <Link href="/admin/dashboard" className={`nav-link ${pathname === '/admin/dashboard' ? 'active fw-bold' : 'text-white'}`}>
                Dashboard
              </Link>
            </li>
          )}
          <li className="nav-item mb-1">
            <Link href="/admin/ordenes" className={`nav-link ${pathname === '/admin/ordenes' ? 'active fw-bold' : 'text-white'}`}>
              Órdenes / Boletas
            </Link>
          </li>
          <li className="nav-item mb-1">
            <Link href="/admin/productos" className={`nav-link ${pathname === '/admin/productos' ? 'active fw-bold' : 'text-white'}`}>
              Productos
            </Link>
          </li>
          <li className="nav-item mb-1">
            <Link href="/admin/ofertas" className={`nav-link ${pathname === '/admin/ofertas' ? 'active fw-bold' : 'text-white'}`}>
              Ofertas / Combos
            </Link>
          </li>
          {esAdmin && (
            <>
              <li className="nav-item mb-1">
                <Link href="/admin/categorias" className={`nav-link ${pathname === '/admin/categorias' ? 'active fw-bold' : 'text-white'}`}>
                  Categorías
                </Link>
              </li>
              <li className="nav-item mb-1">
                <Link href="/admin/usuarios" className={`nav-link ${pathname === '/admin/usuarios' ? 'active fw-bold' : 'text-white'}`}>
                  Usuarios
                </Link>
              </li>
            </>
          )}
        </ul>

        <hr />
        <Link href="/" className="btn btn-outline-light btn-sm w-100 mb-2">
          Ir a la Tienda
        </Link>
        <button onClick={handleLogout} className="btn btn-outline-danger btn-sm w-100">
          Cerrar Sesión
        </button>
      </div>

      <div className="flex-grow-1 bg-light p-4 overflow-auto">
        {children}
      </div>
    </div>
  );
}