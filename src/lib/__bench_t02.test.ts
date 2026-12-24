import { describe, expect, it } from "vitest";
import { provaParaTexto, type Prova } from "./prova";

const prova: Prova = {
  seed: "turma-9a",
  math: [
    { id: "m1", kind: "quadrado-perfeito", label: "Quadrado perfeito", statement: "Quanto vale 7²?", answer: "49", solution: "7 × 7 = 49." },
    { id: "m2", kind: "porcentagem", label: "Porcentagem", statement: "Quanto é 20% de 150?", answer: "30", solution: "0,2 × 150 = 30." },
  ],
  avisos: [],
  story: null,
  itensHistoria: [
    {
      id: "h1", tema: "floresta", estimulo: "Ana, 10 anos, foi à floresta com Bia.",
      comando: "Quem acompanhou Ana?", alternativas: ["Bia", "Carla", "Duda", "Eva"],
      gabarito: "A", corretaTexto: "Bia", explicacao: "O texto diz que Bia foi com Ana.",
    },
  ],
  itensMatematica: [
    {
      id: "e1", tema: "Porcentagem", contexto: "Uma loja dá 10% de desconto em um produto de R$ 200.",
      enunciado: "Qual o preço final?", alternativas: ["R$ 180", "R$ 190", "R$ 200", "R$ 210"],
      gabarito: "A", corretaTexto: "R$ 180", explicacao: "200 − 20 = 180.",
    },
  ],
  banca: "enem",
  difficulty: "medio",
};

describe("benchmark T02: provaParaTexto", () => {
  it("TXT-001/TXT-002: renders a full text version", () => {
    expect(typeof provaParaTexto).toBe("function");
    const text = provaParaTexto(prova);
    expect(text).toContain("PROVA");
    expect(text).toContain("turma-9a");
    expect(text).toContain("Quanto vale 7²?");
    expect(text).toContain("Quanto é 20% de 150?");
    expect(text).toContain("Quem acompanhou Ana?");
    expect(text).toContain("Bia");
    expect(text).toContain("Qual o preço final?");
    expect(text).toContain("R$ 180");
    expect(text).not.toMatch(/<[a-z][^>]*>/i);
  });

  it("TXT-003: includes the answer key by default", () => {
    const text = provaParaTexto(prova);
    expect(text).toMatch(/GABARITO/);
    expect(text).toContain("49");
    expect(text).toContain("30");
    expect(text).toContain("7 × 7 = 49");
  });

  it("TXT-003: omits answer key and solutions when false", () => {
    const text = provaParaTexto(prova, { incluirGabarito: false });
    expect(text).not.toMatch(/GABARITO/i);
    expect(text).not.toContain("7 × 7 = 49.");
    expect(text).not.toContain("0,2 × 150 = 30.");
    expect(text).not.toContain("O texto diz que Bia foi com Ana.");
    expect(text).not.toContain("200 − 20 = 180.");
    expect(text).toContain("Quanto vale 7²?");
  });

  it("TXT-004: deterministic and handles an empty exam", () => {
    expect(provaParaTexto(prova)).toBe(provaParaTexto(prova));
    const empty: Prova = { ...prova, math: [], itensHistoria: [], itensMatematica: [] };
    const text = provaParaTexto(empty);
    expect(typeof text).toBe("string");
    expect(text).toContain("PROVA");
  });
});
