export type Obra = {
  /** identificador único */
  slug: string;
  titulo: string;
  /** foto vista de cima (PNG com fundo transparente), usada na galeria */
  topo: string;
  /** foto de perfil, mostrada ao clicar na obra */
  perfil: string;
  ano?: number;
  serie?: string;
  tecnica?: string; // ex.: "Grés, esmalte de alta temperatura"
  dimensoes?: string; // ex.: "24 × 18 cm"
  descricao?: string;
};

// Títulos provisórios: edite à vontade e preencha ano, técnica, dimensões etc.
export const obras: Obra[] = [
  { slug: "obra-01", titulo: "Tigela Terra Escura", topo: "/obras/topo1.png", perfil: "/perfil/perfil1.jpeg" },
  { slug: "obra-02", titulo: "Tigela Dupla Verde", topo: "/obras/topo2.png", perfil: "/perfil/perfil2.jpeg" },
  { slug: "obra-03", titulo: "Prato Espiral", topo: "/obras/topo3.png", perfil: "/perfil/perfil3.jpeg" },
  { slug: "obra-04", titulo: "Coador Branco", topo: "/obras/topo4.png", perfil: "/perfil/perfil4.jpeg" },
  { slug: "obra-05", titulo: "Vaso Esfera", topo: "/obras/topo5.png", perfil: "/perfil/perfil5.jpeg" },
  { slug: "obra-06", titulo: "Porta-joias Areia", topo: "/obras/topo6.png", perfil: "/perfil/perfil6.jpeg" },
  { slug: "obra-07", titulo: "Vaso Texturizado", topo: "/obras/topo7.png", perfil: "/perfil/perfil7.jpeg" },
  { slug: "obra-08", titulo: "Petisqueira Cinco Verde", topo: "/obras/topo8.png", perfil: "/perfil/perfil8.jpeg" },
  { slug: "obra-09", titulo: "Tigela Dupla Verde II", topo: "/obras/topo9.png", perfil: "/perfil/perfil9.jpeg" },
  { slug: "obra-10", titulo: "Petisqueira Seis Musgo", topo: "/obras/topo10.png", perfil: "/perfil/perfil10.jpeg" },
  { slug: "obra-11", titulo: "Petisqueira Tripla Ferrugem", topo: "/obras/topo11.png", perfil: "/perfil/perfil11.jpeg" },
  { slug: "obra-12", titulo: "Petisqueira Seis Negra", topo: "/obras/topo12.png", perfil: "/perfil/perfil12.jpeg" },
];
