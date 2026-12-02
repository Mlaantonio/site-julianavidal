"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useObraAberta } from "./ObraAbertaContext";

const links = [
  { href: "/", label: "Obras" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { obraAberta } = useObraAberta();
  const overlayRef = useRef<HTMLDivElement>(null);

  // Animação de abrir/fechar o menu em tela cheia
  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;
    const items = el.querySelectorAll("[data-menu-item]");
    if (open) {
      gsap.set(el, { pointerEvents: "auto" });
      gsap.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power4.inOut" });
      gsap.fromTo(
        items,
        { yPercent: 110 },
        { yPercent: 0, duration: 0.8, ease: "power4.out", stagger: 0.08, delay: 0.3 },
      );
    } else {
      gsap.to(el, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.6,
        ease: "power4.inOut",
        onComplete: () => {
          gsap.set(el, { pointerEvents: "none" });
        },
      });
    }
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 flex items-start justify-between px-6 py-5 pointer-events-none transition-colors duration-500 ${
          open ? "text-background" : "text-foreground"
        }`}
      >
        {/* Os dois logos ficam sobrepostos (mesma célula do grid) e trocam com fade:
            emblema na galeria, versão simples com uma obra aberta */}
        <Link
          href="/"
          onClick={() => setOpen(false)}
          aria-label="Juliana Vidal — início"
          className={`pointer-events-auto grid transition-[filter] duration-500 ${open ? "invert" : ""}`}
        >
          <Image
            src="/logo-transparente.png"
            alt=""
            width={738}
            height={853}
            priority
            className={`col-start-1 row-start-1 h-auto w-40 md:w-56 transition-opacity duration-500 ${
              obraAberta ? "opacity-0" : "opacity-100"
            }`}
          />
          <Image
            src="/logo-transparente-simples.png"
            alt=""
            width={457}
            height={235}
            priority
            className={`col-start-1 row-start-1 h-auto w-56 md:w-72 transition-opacity duration-500 ${
              obraAberta ? "opacity-100" : "opacity-0"
            }`}
          />
        </Link>
        <button
          onClick={() => setOpen((v) => !v)}
          className="pointer-events-auto text-xs uppercase tracking-[0.2em]"
          aria-expanded={open}
        >
          {open ? "Fechar" : "Menu"}
        </button>
      </header>

      <div
        ref={overlayRef}
        className="fixed inset-0 z-40 flex items-center bg-foreground text-background"
        style={{ clipPath: "inset(0% 0% 100% 0%)", pointerEvents: "none" }}
      >
        <nav className="px-6">
          <ul className="space-y-2">
            {links.map((l) => (
              <li key={l.href} className="overflow-hidden">
                <Link
                  href={l.href}
                  data-menu-item
                  onClick={() => setOpen(false)}
                  className="block font-serif text-6xl md:text-8xl hover:italic"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
