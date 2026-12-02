import Image from "next/image";
import Link from "next/link";

export const metadata = { title: "Contato — Juliana Vidal" };

// Para mudar um contato, edite só esta lista
const contatos = [
  {
    nome: "Instagram",
    detalhe: "@julianavidal.art",
    href: "https://www.instagram.com/julianavidal.art",
    icone: "/logo-instagran.png",
  },
  {
    nome: "WhatsApp",
    detalhe: "+55 85 98889-6766",
    href: "https://wa.me/5585988896766",
    icone: "/logo-whatsapp.png",
  },
];

export default function Contato() {
  return (
    <section className="px-6 pt-56 md:pt-80 pb-24 max-w-3xl">
      <h1 className="font-serif text-5xl md:text-7xl">Contato</h1>
      <p className="mt-8 text-lg leading-relaxed">
        Para encomendas, exposições ou dúvidas sobre as obras, fale com a artista:
      </p>

      <ul className="mt-12 divide-y divide-foreground/15 border-y border-foreground/15">
        {contatos.map((c) => (
          <li key={c.nome}>
            <a
              href={c.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-6 py-6"
            >
              <Image
                src={c.icone}
                alt=""
                width={390}
                height={374}
                className="h-auto w-14 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-110 group-hover:-rotate-6"
              />
              <span className="flex-1">
                <span className="block text-xs uppercase tracking-[0.2em] text-muted">{c.nome}</span>
                <span className="mt-1 block text-2xl md:text-3xl">{c.detalhe}</span>
              </span>
              <span
                aria-hidden
                className="text-2xl transition-transform duration-500 group-hover:translate-x-2"
              >
                →
              </span>
            </a>
          </li>
        ))}
      </ul>
      <Link
        href="/"
        className="mt-16 inline-block text-xs uppercase tracking-[0.2em] hover:italic"
      >
        ← Voltar à galeria
      </Link>
    </section>
  );
}
