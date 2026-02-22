'use client';

import { useEffect, useRef } from 'react';

// Ícones SVG de barbearia como paths
const ICONES_BARBEARIA = [
  // Tesoura
  (ctx: CanvasRenderingContext2D, x: number, y: number, tam: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(tam / 24, tam / 24);
    ctx.beginPath();
    // Lâmina superior
    ctx.moveTo(-8, -10);
    ctx.lineTo(2, -2);
    ctx.lineTo(2, 2);
    ctx.lineTo(-8, 10);
    // Lâmina inferior
    ctx.moveTo(8, -10);
    ctx.lineTo(-2, -2);
    ctx.lineTo(-2, 2);
    ctx.lineTo(8, 10);
    // Círculos (olhais)
    ctx.moveTo(-8, -10);
    ctx.arc(-8, -12, 3, 0, Math.PI * 2);
    ctx.moveTo(8, -10);
    ctx.arc(8, -12, 3, 0, Math.PI * 2);
    ctx.restore();
  },
  // Pente
  (ctx: CanvasRenderingContext2D, x: number, y: number, tam: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(tam / 24, tam / 24);
    ctx.beginPath();
    // Corpo do pente
    ctx.roundRect(-10, -6, 20, 12, 2);
    // Dentes
    for (let i = -8; i <= 8; i += 3) {
      ctx.moveTo(i, -6);
      ctx.lineTo(i, -14);
    }
    ctx.restore();
  },
  // Navalha
  (ctx: CanvasRenderingContext2D, x: number, y: number, tam: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(tam / 24, tam / 24);
    ctx.beginPath();
    // Lâmina
    ctx.moveTo(-12, -2);
    ctx.lineTo(6, -2);
    ctx.lineTo(8, -6);
    ctx.lineTo(12, -6);
    ctx.lineTo(12, 0);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    // Cabo
    ctx.moveTo(-12, 0);
    ctx.lineTo(-12, 6);
    ctx.lineTo(-4, 6);
    ctx.lineTo(-4, 0);
    ctx.restore();
  },
  // Máquina de cortar
  (ctx: CanvasRenderingContext2D, x: number, y: number, tam: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(tam / 24, tam / 24);
    ctx.beginPath();
    // Corpo
    ctx.roundRect(-5, -12, 10, 18, 3);
    // Lâmina
    ctx.moveTo(-6, 6);
    ctx.lineTo(6, 6);
    ctx.lineTo(6, 10);
    ctx.lineTo(-6, 10);
    ctx.closePath();
    // Detalhe no corpo
    ctx.moveTo(-3, -8);
    ctx.lineTo(3, -8);
    ctx.moveTo(-3, -5);
    ctx.lineTo(3, -5);
    ctx.restore();
  },
  // Pincel de barbear
  (ctx: CanvasRenderingContext2D, x: number, y: number, tam: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(tam / 24, tam / 24);
    ctx.beginPath();
    // Pelos do pincel (topo)
    ctx.ellipse(0, -9, 6, 7, 0, 0, Math.PI * 2);
    // Anel metálico
    ctx.moveTo(-4, -2);
    ctx.lineTo(4, -2);
    ctx.lineTo(4, 0);
    ctx.lineTo(-4, 0);
    ctx.closePath();
    // Cabo
    ctx.moveTo(-3, 0);
    ctx.lineTo(3, 0);
    ctx.lineTo(2, 12);
    ctx.lineTo(-2, 12);
    ctx.closePath();
    ctx.restore();
  },
  // Poste de barbearia (barber pole)
  (ctx: CanvasRenderingContext2D, x: number, y: number, tam: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(tam / 24, tam / 24);
    ctx.beginPath();
    // Esfera topo
    ctx.arc(0, -13, 3, 0, Math.PI * 2);
    // Cilindro
    ctx.moveTo(-4, -10);
    ctx.lineTo(-4, 10);
    ctx.lineTo(4, 10);
    ctx.lineTo(4, -10);
    ctx.closePath();
    // Listras
    ctx.moveTo(-4, -6);
    ctx.lineTo(4, -2);
    ctx.moveTo(-4, -1);
    ctx.lineTo(4, 3);
    ctx.moveTo(-4, 4);
    ctx.lineTo(4, 8);
    // Base
    ctx.moveTo(-5, 10);
    ctx.lineTo(5, 10);
    ctx.lineTo(5, 13);
    ctx.lineTo(-5, 13);
    ctx.closePath();
    ctx.restore();
  },
];

interface Icone {
  x: number;
  y: number;
  tamanho: number;
  tipo: number;
  rotacao: number;
  velRotacao: number;
  opacidade: number;
  opacidadeBase: number;
  brilho: number; // 0 = apagado, 1 = aceso
  vx: number;
  vy: number;
}

export default function GravityBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrameId: number;
    let icones: Icone[] = [];
    let mouse = { x: -1000, y: -1000 };

    function redimensionar() {
      canvas!.width = window.innerWidth;
      canvas!.height = window.innerHeight;
    }

    function criarIcones() {
      icones = [];
      const total = Math.floor((canvas!.width * canvas!.height) / 55000);

      for (let i = 0; i < total; i++) {
        const opBase = Math.random() * 0.1 + 0.03;
        icones.push({
          x: Math.random() * canvas!.width,
          y: Math.random() * canvas!.height,
          tamanho: Math.random() * 24 + 28,
          tipo: Math.floor(Math.random() * ICONES_BARBEARIA.length),
          rotacao: Math.random() * Math.PI * 2,
          velRotacao: (Math.random() - 0.5) * 0.003,
          opacidade: opBase,
          opacidadeBase: opBase,
          brilho: 0,
          vx: (Math.random() - 0.5) * 0.15,
          vy: (Math.random() - 0.5) * 0.15,
        });
      }
    }

    function desenhar() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);

      icones.forEach((ic) => {
        // Distância do mouse
        const dx = mouse.x - ic.x;
        const dy = mouse.y - ic.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const raioInfluencia = 150;

        // Efeito "acender" ao passar o mouse
        if (dist < raioInfluencia) {
          const intensidade = 1 - dist / raioInfluencia;
          ic.brilho += (intensidade - ic.brilho) * 0.08;
        } else {
          ic.brilho += (0 - ic.brilho) * 0.03;
        }

        // Opacidade final: base + brilho
        ic.opacidade = ic.opacidadeBase + ic.brilho * 0.6;

        // Movimento lento flutuante
        ic.x += ic.vx;
        ic.y += ic.vy;
        ic.rotacao += ic.velRotacao;

        // Wrap around
        if (ic.x < -30) ic.x = canvas!.width + 30;
        if (ic.x > canvas!.width + 30) ic.x = -30;
        if (ic.y < -30) ic.y = canvas!.height + 30;
        if (ic.y > canvas!.height + 30) ic.y = -30;

        // Desenhar
        ctx!.save();
        ctx!.translate(ic.x, ic.y);
        ctx!.rotate(ic.rotacao);
        ctx!.globalAlpha = ic.opacidade;

        // Cor: dourado quando "aceso", roxo quando apagado
        const r = Math.round(109 + (197 - 109) * ic.brilho);
        const g = Math.round(40 + (160 - 40) * ic.brilho);
        const b = Math.round(217 + (89 - 217) * ic.brilho);
        ctx!.strokeStyle = `rgb(${r}, ${g}, ${b})`;
        ctx!.lineWidth = 1.2;
        ctx!.lineCap = 'round';
        ctx!.lineJoin = 'round';

        // Glow quando aceso
        if (ic.brilho > 0.1) {
          ctx!.shadowColor = `rgba(197, 160, 89, ${ic.brilho * 0.5})`;
          ctx!.shadowBlur = 12 * ic.brilho;
        }

        // Desenhar o ícone
        ICONES_BARBEARIA[ic.tipo](ctx!, 0, 0, ic.tamanho);
        ctx!.stroke();

        ctx!.restore();
      });

      animFrameId = requestAnimationFrame(desenhar);
    }

    function moverMouse(e: MouseEvent) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }

    function sairMouse() {
      mouse.x = -1000;
      mouse.y = -1000;
    }

    redimensionar();
    criarIcones();
    desenhar();

    window.addEventListener('resize', () => {
      redimensionar();
      criarIcones();
    });
    window.addEventListener('mousemove', moverMouse);
    window.addEventListener('mouseleave', sairMouse);

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', redimensionar);
      window.removeEventListener('mousemove', moverMouse);
      window.removeEventListener('mouseleave', sairMouse);
    };
  }, []);

  return (
    <div className="gravity-bg">
      <canvas ref={canvasRef} />
    </div>
  );
}
