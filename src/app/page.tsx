import Galeria from "@/components/Galeria";
import { obras } from "@/data/obras";

export default function Home() {
  return (
    <>
      <h1 className="sr-only">Juliana Vidal — obras em cerâmica</h1>
      <Galeria obras={obras} />
    </>
  );
}
