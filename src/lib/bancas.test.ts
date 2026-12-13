import { describe, expect, it } from "vitest";
import { BANCAS, gerarItensHistoria } from "./bancas";
import { criarRng } from "./rng";

describe("gerarItensHistoria (piloto ENEM História)", () => {
  it("ENEM/FUVEST geram 5 alternativas; Unicamp gera 4", () => {
    const enem = gerarItensHistoria(criarRng("s1"), 4, "enem");
    const fuvest = gerarItensHistoria(criarRng("s1"), 4, "fuvest");
    const unicamp = gerarItensHistoria(criarRng("s1"), 4, "unicamp");
    expect(enem.every((i) => i.alternativas.length === 5)).toBe(true);
    expect(fuvest.every((i) => i.alternativas.length === 5)).toBe(true);
    expect(unicamp.every((i) => i.alternativas.length === 4)).toBe(true);
  });

  it("exatamente uma alternativa é a correta e o gabarito aponta para ela", () => {
    const itens = gerarItensHistoria(criarRng("seed-x"), 8, "enem");
    for (const item of itens) {
      expect(new Set(item.alternativas).size).toBe(item.alternativas.length);
      const idx = "ABCDE".indexOf(item.gabarito);
      expect(item.alternativas[idx]).toBe(item.corretaTexto);
      expect(item.alternativas.filter((a) => a === item.corretaTexto)).toHaveLength(1);
    }
  });

  it("mesma seed reproduz; outra seed muda a ordem das alternativas", () => {
    const a = gerarItensHistoria(criarRng("turma-a"), 5, "enem");
    const b = gerarItensHistoria(criarRng("turma-a"), 5, "enem");
    const c = gerarItensHistoria(criarRng("turma-b"), 5, "enem");
    expect(a).toEqual(b);
    const ordemA = a.map((i) => i.alternativas.join("|")).join(";");
    const ordemC = c.map((i) => i.alternativas.join("|")).join(";");
    expect(ordemA).not.toBe(ordemC);
  });

  it("perfis declaram o formato validado nas provas oficiais", () => {
    expect(BANCAS.enem.alternativas).toBe(5);
    expect(BANCAS.fuvest.alternativas).toBe(5);
    expect(BANCAS.unicamp.alternativas).toBe(4);
  });
});
