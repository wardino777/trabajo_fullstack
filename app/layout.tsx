import type { Metadata } from 'next';
import 'bootstrap/dist/css/bootstrap.min.css';
import Navbar from '@/components/Navbar'; // Importamos el Navbar

export const metadata: Metadata = {
  title: 'Mi Tienda Online',
  description: 'Evaluación Parcial 2 - Duoc UC',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>
        <Navbar /> {/* Se renderiza arriba de todo */}
        <main>{children}</main> {/* Aquí cambian las vistas según la ruta */}
      </body>
    </html>
  );
}