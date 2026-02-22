'use client';

import './globals.css';
import Sidebar from '@/componentes/Sidebar';
import GravityBackground from '@/componentes/GravityBackground';
import { useTema } from '@/lib/useTema';
import AuthProvider from '@/componentes/AuthProvider';
import { usePathname } from 'next/navigation';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { tema, alternarTema } = useTema();

  return (
    <html lang="pt-BR" data-tema={tema}>
      <head>
        <title>BarberFlow AI - Dashboard</title>
        <meta name="description" content="Ecossistema inteligente de gestão para barbearias" />
      </head>
      <body>
        <GravityBackground />
        <AuthProvider>
          {pathname === '/login' ? (
            children
          ) : (
            <div className="layout-app">
              <Sidebar tema={tema} onAlternarTema={alternarTema} />
              <main className="conteudo-principal">{children}</main>
            </div>
          )}
        </AuthProvider>
      </body>
    </html>
  );
}
