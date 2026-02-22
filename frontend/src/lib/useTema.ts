'use client';

import { useState, useEffect } from 'react';

export function useTema() {
  const [tema, setTema] = useState<'escuro' | 'claro'>('escuro');

  useEffect(() => {
    const salvo = localStorage.getItem('barberflow-tema') as 'escuro' | 'claro' | null;
    if (salvo) setTema(salvo);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-tema', tema);
    localStorage.setItem('barberflow-tema', tema);
  }, [tema]);

  const alternarTema = () => setTema((t) => (t === 'escuro' ? 'claro' : 'escuro'));

  return { tema, alternarTema };
}
