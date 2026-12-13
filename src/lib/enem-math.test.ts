import { describe, expect, it } from "vitest";
import { gerarItensEnemMatematica } from "./enem-math";
import { criarRng } from "./rng";

describe("gerarItensEnemMatematica", () => {
  it("respeita o nº de alternativas da banca e aponta a correta no gabarito", () => {
    const enem = gerarItensEnemMatematica(criarRng("m1"), 6, "enem");
    const unicamp = gerarItensEnemMatematica(criarRng("m1"), 6, "unicamp");
    expect(enem.every((i) => i.alternativas.length === 5)).toBe(true);
    expect(unicamp.every((i) => i.alternativas.length === 4)).toBe(true);
    for (const item of [...enem, ...unicamp]) {
      expect(new Set(item.alternativas).size).toBe(item.alternativas.length);
      const idx = "ABCDE".indexOf(item.gabarito);
      expect(item.alternativas[idx]).toBe(item.corretaTexto);
      expect(item.contexto.length).toBeGreaterThan(20);
      expect(item.explicacao.length).toBeGreaterThan(10);
    }
  });

  it("é determinístico pela seed e muda com outra seed", () => {
    const a = gerarItensEnemMatematica(criarRng("turma-a"), 4, "enem");
    const b = gerarItensEnemMatematica(criarRng("turma-a"), 4, "enem");
    const c = gerarItensEnemMatematica(criarRng("turma-b"), 4, "enem");
    expect(a).toEqual(b);
    expect(a.map((i) => i.contexto).join()).not.toBe(c.map((i) => i.contexto).join());
  });
});
