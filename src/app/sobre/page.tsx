import Link from "next/link";

export const metadata = { title: "Sobre — Juliana Vidal" };

// Cada item da lista vira um parágrafo
const paragrafos = [
  "Com uma energia vibrante e um olhar atento à beleza do essencial, Juliana Vidal transforma a argila em peças autorais que unem o vigor da natureza à pureza do design minimalista. Inspirada pela expressividade visceral do ambiente, ela traduz intensidade emocional em criações surpreendentemente serenas, onde a força do gesto se equilibra com a delicadeza das formas.",
  "Seu trabalho dialoga com a tradição da cerâmica contemporânea, evocando a organicidade escultórica e eternizado seus traços. Juliana valoriza a imperfeição natural da matéria-prima, deixando que o próprio barro dite o ritmo e o contorno de cada peça.",
  "Texturas cruas e linhas clean, Juliana cria cerâmicas de formas marcantes que convidam ao toque e à contemplação. Cada obra carrega a assinatura de seu espírito solar e inquieto, trazendo para o cotidiano a sofisticação silenciosa do feito à mão.",
];

export default function Sobre() {
  return (
    <section className="px-6 pt-56 md:pt-80 pb-24 max-w-3xl">
      <h1 className="font-serif text-5xl md:text-7xl">Sobre</h1>

      <div className="mt-8 space-y-6 text-lg leading-relaxed">
        {paragrafos.map((texto, i) => (
          <p key={i}>{texto}</p>
        ))}
      </div>

      <Link
        href="/"
        className="mt-16 inline-block text-xs uppercase tracking-[0.2em] hover:italic"
      >
        ← Voltar à galeria
      </Link>
    </section>
  );
}
