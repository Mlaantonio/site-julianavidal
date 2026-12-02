"use client";

import { createContext, useContext, useState } from "react";

/*
 * Diz ao resto do site (ex.: o cabeçalho) se há uma obra aberta na galeria,
 * para o logo trocar entre o emblema e a versão simples.
 */
type Valor = { obraAberta: boolean; setObraAberta: (v: boolean) => void };

const Ctx = createContext<Valor>({ obraAberta: false, setObraAberta: () => {} });

export function ObraAbertaProvider({ children }: { children: React.ReactNode }) {
  const [obraAberta, setObraAberta] = useState(false);
  return <Ctx.Provider value={{ obraAberta, setObraAberta }}>{children}</Ctx.Provider>;
}

export const useObraAberta = () => useContext(Ctx);
