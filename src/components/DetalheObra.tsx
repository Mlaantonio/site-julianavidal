"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { Obra } from "@/data/obras";

type Props = {
  obras: Obra[];
  indexInicial: number;
  /** posição da obra clicada na galeria, de onde a animação parte */
  rectOrigem: DOMRect;
  onFechar: () => void;
};

/*
 * Ao clicar numa obra: a foto vista de cima voa até o quadro da esquerda,
 * a foto de perfil desliza por cima dela (revelação de baixo para cima)
 * e as informações aparecem ao lado.
 */
export default function DetalheObra({ obras, indexInicial, rectOrigem, onFechar }: Props) {
  const [index, setIndex] = useState(indexInicial);
  const obra = obras[index];

  const raizRef = useRef<HTMLDivElement>(null);
  const fundoRef = useRef<HTMLDivElement>(null);
  const quadroRef = useRef<HTMLDivElement>(null);
  const perfilRef = useRef<HTMLDivElement>(null);
  const cloneRef = useRef<HTMLDivElement>(null);
  const textoRef = useRef<HTMLDivElement>(null);
  const indexAnterior = useRef(indexInicial);
  const saindo = useRef(false);

  // Animação de entrada
  useLayoutEffect(() => {
    const quadro = quadroRef.current!.getBoundingClientRect();
    const clone = cloneRef.current!;
    // A foto de cima cresce até ocupar o quadro inteiro (maximizada)
    const lado = Math.min(quadro.width, quadro.height);

    gsap.set(clone, {
      left: rectOrigem.left,
      top: rectOrigem.top,
      width: rectOrigem.width,
      height: rectOrigem.height,
    });

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(fundoRef.current, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power2.out" }, 0)
        .to(
          clone,
          {
            left: quadro.left + (quadro.width - lado) / 2,
            top: quadro.top + (quadro.height - lado) / 2,
            width: lado,
            height: lado,
            rotate: 90,
            duration: 1.1,
            ease: "expo.inOut",
          },
          0,
        )
        // Só depois que a foto de cima termina de maximizar (+ uma pausa curta),
        // a foto de perfil desliza por cima dela
        .addLabel("perfil", ">0.25")
        .fromTo(
          perfilRef.current,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut" },
          "perfil",
        )
        .fromTo(
          perfilRef.current!.querySelector("img"),
          { scale: 1.25 },
          { scale: 1, duration: 1.6, ease: "expo.out" },
          "perfil",
        )
        .to(clone, { yPercent: -25, opacity: 0, duration: 0.9, ease: "expo.inOut" }, "perfil+=0.1")
        .fromTo(
          textoRef.current!.querySelectorAll("[data-anima]"),
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.07 },
          "perfil+=0.5",
        );
    }, raizRef);
    return () => ctx.revert();
  }, [rectOrigem]);

  // Troca entre obras (anterior/próxima)
  useEffect(() => {
    // Só anima quando a obra realmente muda. (Um marcador de "primeira vez"
    // falha no modo dev, onde o React executa os efeitos duas vezes.)
    if (indexAnterior.current === index) return;
    indexAnterior.current = index;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        perfilRef.current,
        { clipPath: "inset(0% 0% 0% 100%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "expo.inOut" },
      );
      gsap.fromTo(
        textoRef.current!.querySelectorAll("[data-anima]"),
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.8, ease: "expo.out", stagger: 0.05, delay: 0.3 },
      );
    }, raizRef);
    return () => ctx.revert();
  }, [index]);

  const fechar = () => {
    if (saindo.current) return;
    saindo.current = true;
    gsap.to(raizRef.current, { opacity: 0, duration: 0.5, ease: "power2.inOut", onComplete: onFechar });
  };

  const navegar = (passo: number) => setIndex((i) => (i + passo + obras.length) % obras.length);

  // Teclado: Esc fecha, setas navegam
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar();
      if (e.key === "ArrowRight") navegar(1);
      if (e.key === "ArrowLeft") navegar(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const detalhes = [
    ["Ano", obra.ano],
    ["Série", obra.serie],
    ["Técnica", obra.tecnica],
    ["Dimensões", obra.dimensoes],
  ].filter(([, v]) => v);

  return (
    <div ref={raizRef} className="fixed inset-0 z-30" role="dialog" aria-modal="true" aria-label={obra.titulo}>
      <div ref={fundoRef} className="absolute inset-0 bg-background" />

      <div className="relative grid h-full grid-rows-[auto_1fr] md:grid-cols-2 md:grid-rows-1 gap-6 px-6 pt-40 pb-8 md:pt-48">
        {/* Quadro da foto de perfil */}
        <div ref={quadroRef} className="relative h-[52vh] md:h-full">
          <div ref={perfilRef} className="absolute inset-0 overflow-hidden" style={{ clipPath: "inset(100% 0% 0% 0%)" }}>
            <Image
              key={obra.perfil}
              src={obra.perfil}
              alt={obra.titulo}
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Informações */}
        <div ref={textoRef} className="flex flex-col justify-between md:pl-8">
          <div>
            <div className="overflow-hidden">
              <p data-anima className="text-xs uppercase tracking-[0.2em] text-muted">
                {String(index + 1).padStart(2, "0")} / {String(obras.length).padStart(2, "0")}
              </p>
            </div>
            <div className="overflow-hidden mt-3">
              {/* pb: espaço para as pernas do g/p/q não serem cortadas pela máscara */}
              <h2 data-anima className="font-serif text-5xl md:text-7xl leading-[1.05] pb-[0.15em]">
                {obra.titulo}
              </h2>
            </div>
            {obra.descricao && (
              <div className="overflow-hidden mt-6">
                <p data-anima className="max-w-md text-base leading-relaxed">
                  {obra.descricao}
                </p>
              </div>
            )}
            {detalhes.length > 0 && (
              <dl className="mt-8 max-w-md divide-y divide-foreground/15 border-y border-foreground/15 text-sm">
                {detalhes.map(([k, v]) => (
                  <div key={k as string} className="overflow-hidden">
                    <div data-anima className="flex justify-between py-2">
                      <dt className="text-muted">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between text-xs uppercase tracking-[0.2em]">
            <button type="button" onClick={fechar} className="hover:italic">
              ← Voltar à galeria
            </button>
            <div className="flex gap-6">
              <button type="button" onClick={() => navegar(-1)} className="hover:italic">
                Anterior
              </button>
              <button type="button" onClick={() => navegar(1)} className="hover:italic">
                Próxima
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Foto vista de cima que "voa" da galeria até o quadro */}
      <div ref={cloneRef} className="pointer-events-none fixed">
        <Image src={obras[indexInicial].topo} alt="" fill sizes="50vw" className="object-contain" />
      </div>
    </div>
  );
}
