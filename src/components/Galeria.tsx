"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { Obra } from "@/data/obras";
import DetalheObra from "./DetalheObra";
import { useObraAberta } from "./ObraAbertaContext";

/*
 * Galeria "canvas" infinita: as obras ficam espalhadas numa grade que se repete
 * em todas as direções. Arrastar (mouse/dedo) ou rolar move a grade, com inércia.
 */

const COLS = 6;
const ROWS = 4;

// Pseudoaleatório determinístico (mesmo resultado no servidor e no navegador)
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

type Slot = { obra: Obra; index: number; col: number; row: number; jx: number; jy: number; escala: number; giro: number };

function montarSlots(obras: Obra[]): Slot[] {
  const slots: Slot[] = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    // Desloca a ordem por linha para a mesma obra não ficar empilhada
    const row = Math.floor(i / COLS);
    const col = i % COLS;
    const index = (col + row * 3 + Math.floor(i / obras.length) * 5) % obras.length;
    slots.push({
      obra: obras[index],
      index,
      col,
      row,
      jx: (rand(i + 1) - 0.5) * 0.35,
      jy: (rand(i + 101) - 0.5) * 0.35,
      escala: 0.7 + rand(i + 201) * 0.35,
      // arredondado: com muitas casas decimais, o navegador arredonda diferente
      // do servidor e o React acusa erro de hidratação
      giro: Math.round((rand(i + 301) - 0.5) * 300) / 10,
    });
  }
  return slots;
}

export default function Galeria({ obras }: { obras: Obra[] }) {
  const [slots] = useState(() => montarSlots(obras));
  const [aberta, setAberta] = useState<{ index: number; rect: DOMRect } | null>(null);
  const { setObraAberta } = useObraAberta();

  // Se sair da página com uma obra aberta, o logo volta ao emblema
  useEffect(() => () => setObraAberta(false), [setObraAberta]);

  const palcoRef = useRef<HTMLDivElement>(null);
  const itensRef = useRef<(HTMLDivElement | null)[]>([]);
  const dicaRef = useRef<HTMLDivElement>(null);

  // Estado do movimento (fora do React para rodar a 60fps sem re-render)
  const mov = useRef({ x: 0, y: 0, alvoX: 0, alvoY: 0, cel: 300, arrastando: false, moveu: 0, lastX: 0, lastY: 0, vx: 0, vy: 0, pausado: false });

  // Loop de animação: suaviza a posição e reposiciona cada obra com "wrap"
  useEffect(() => {
    const m = mov.current;
    const medir = () => {
      m.cel = Math.max(180, window.innerWidth / (COLS - 1), window.innerHeight / (ROWS - 1));
    };
    medir();
    window.addEventListener("resize", medir);

    const tick = () => {
      if (m.pausado) return;
      m.x += (m.alvoX - m.x) * 0.09;
      m.y += (m.alvoY - m.y) * 0.09;
      const larg = COLS * m.cel;
      const alt = ROWS * m.cel;
      slots.forEach((s, i) => {
        const el = itensRef.current[i];
        if (!el) return;
        const px = mod((s.col + 0.5 + s.jx) * m.cel + m.x, larg) - m.cel;
        const py = mod((s.row + 0.5 + s.jy) * m.cel + m.y, alt) - m.cel;
        el.style.width = el.style.height = `${m.cel * s.escala}px`;
        el.style.transform = `translate3d(${px - (m.cel * s.escala) / 2}px, ${py - (m.cel * s.escala) / 2}px, 0)`;
      });
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", medir);
    };
  }, [slots]);

  // Entrada: obras aparecem uma a uma
  useEffect(() => {
    const imgs = itensRef.current.map((el) => el?.firstElementChild).filter(Boolean);
    gsap.fromTo(
      imgs,
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 1.2, ease: "expo.out", stagger: { each: 0.04, from: "random" }, delay: 0.2 },
    );
  }, []);

  const esconderDica = () => {
    if (dicaRef.current) gsap.to(dicaRef.current, { opacity: 0, duration: 0.4 });
  };

  // Arrastar
  const onPointerDown = (e: React.PointerEvent) => {
    const m = mov.current;
    m.arrastando = true;
    m.moveu = 0;
    m.lastX = e.clientX;
    m.lastY = e.clientY;
    m.vx = m.vy = 0;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const m = mov.current;
    if (!m.arrastando) return;
    const dx = e.clientX - m.lastX;
    const dy = e.clientY - m.lastY;
    m.lastX = e.clientX;
    m.lastY = e.clientY;
    m.moveu += Math.abs(dx) + Math.abs(dy);
    m.vx = dx;
    m.vy = dy;
    m.alvoX += dx;
    m.alvoY += dy;
    if (m.moveu > 6) {
      // Só captura o ponteiro quando vira arraste, para não "roubar" o clique das obras
      if (!palcoRef.current?.hasPointerCapture(e.pointerId)) palcoRef.current?.setPointerCapture(e.pointerId);
      palcoRef.current?.classList.add("cursor-grabbing");
      esconderDica();
    }
  };
  const onPointerUp = () => {
    const m = mov.current;
    m.arrastando = false;
    // Inércia: continua deslizando um pouco ao soltar
    m.alvoX += m.vx * 12;
    m.alvoY += m.vy * 12;
    palcoRef.current?.classList.remove("cursor-grabbing");
  };

  // Rolagem do mouse/trackpad também move a grade
  useEffect(() => {
    const el = palcoRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const m = mov.current;
      if (m.pausado) return;
      m.alvoX -= e.deltaX;
      m.alvoY -= e.deltaY;
      esconderDica();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const abrir = (i: number, index: number) => {
    const m = mov.current;
    if (m.moveu > 6) return; // foi arraste, não clique
    const img = itensRef.current[i]?.firstElementChild as HTMLElement | null;
    if (!img) return;
    m.pausado = true;
    setAberta({ index, rect: img.getBoundingClientRect() });
    setObraAberta(true);
  };

  const fechar = useCallback(() => {
    mov.current.pausado = false;
    setAberta(null);
    setObraAberta(false);
  }, [setObraAberta]);

  const centralizar = () => {
    const m = mov.current;
    m.alvoX = Math.round(m.alvoX / (COLS * m.cel)) * COLS * m.cel;
    m.alvoY = Math.round(m.alvoY / (ROWS * m.cel)) * ROWS * m.cel;
  };

  return (
    <>
      <div
        ref={palcoRef}
        className="fixed inset-0 overflow-hidden cursor-grab select-none touch-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {slots.map((s, i) => (
          <div
            key={i}
            ref={(el) => {
              itensRef.current[i] = el;
            }}
            className="absolute left-0 top-0 will-change-transform"
            // tamanho inicial até o primeiro quadro da animação calcular o real
            style={{ width: 240, height: 240 }}
          >
            <button
              type="button"
              onClick={() => abrir(i, s.index)}
              aria-label={s.obra.titulo}
              className="group relative block h-full w-full"
              style={{ rotate: `${s.giro}deg` }}
            >
              <Image
                src={s.obra.topo}
                alt=""
                fill
                draggable={false}
                sizes="(min-width: 768px) 25vw, 45vw"
                className="pointer-events-none object-contain transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-110 group-hover:rotate-6"
                style={{ visibility: aberta && aberta.index === s.index ? "hidden" : "visible" }}
              />
            </button>
          </div>
        ))}
      </div>

      {/* Controles e dica */}
      <div
        ref={dicaRef}
        className="pointer-events-none fixed left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-foreground/85 px-5 py-2 text-xs uppercase tracking-[0.2em] text-background"
      >
        Arraste para explorar
      </div>
      <div className="fixed bottom-5 inset-x-6 z-10 flex items-center justify-between text-xs uppercase tracking-[0.2em]">
        <span>{obras.length} obras</span>
        <button type="button" onClick={centralizar} className="hover:italic">
          Centralizar
        </button>
      </div>

      {aberta && (
        <DetalheObra
          obras={obras}
          indexInicial={aberta.index}
          rectOrigem={aberta.rect}
          onFechar={fechar}
        />
      )}
    </>
  );
}
