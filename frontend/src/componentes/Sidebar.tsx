'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FiHome,
  FiCalendar,
  FiUsers,
  FiScissors,
  FiUser,
  FiPackage,
  FiSun,
  FiMoon,
} from 'react-icons/fi';

const itensMenu = [
  { href: '/', icone: FiHome, rotulo: 'Dashboard' },
  { href: '/agendamentos', icone: FiCalendar, rotulo: 'Agendamentos' },
  { href: '/profissionais', icone: FiScissors, rotulo: 'Profissionais' },
  { href: '/clientes', icone: FiUser, rotulo: 'Clientes' },
  { href: '/servicos', icone: FiUsers, rotulo: 'Serviços' },
  { href: '/produtos', icone: FiPackage, rotulo: 'Produtos' },
];

interface SidebarProps {
  tema: 'escuro' | 'claro';
  onAlternarTema: () => void;
}

export default function Sidebar({ tema, onAlternarTema }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="icone-logo">💈</div>
        <h1>BarberFlow</h1>
      </div>
      <nav className="sidebar-nav">
        {itensMenu.map((item) => {
          const Icone = item.icone;
          const ativo = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${ativo ? 'ativo' : ''}`}
            >
              <Icone className="icone" />
              <span>{item.rotulo}</span>
            </Link>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <button className="toggle-tema" onClick={onAlternarTema}>
          {tema === 'escuro' ? (
            <>
              <FiSun className="icone-tema" />
              <span>Modo Claro</span>
            </>
          ) : (
            <>
              <FiMoon className="icone-tema" />
              <span>Modo Escuro</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
