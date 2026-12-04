'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { obtenerUsuarioSesion } from '@/services/database';

export default function AdminRootPage() {
  const router = useRouter();

  useEffect(() => {
    const sesion = obtenerUsuarioSesion();
    if (!sesion || sesion.rol === 'CLIENTE') {
      router.replace('/login');
    } else if (sesion.rol === 'VENDEDOR') {
      router.replace('/admin/productos');
    } else {
      router.replace('/admin/dashboard');
    }
  }, [router]);

  return null;
}