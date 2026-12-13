import { describe, expect, it } from "vitest";
import {
  areaRetangulo,
  fracaoSimplificar,
  gerarMatematica,
  perimetroTriangulo,
  pitagoras,
  quadradoPerfeito,
  raizQuadradaAproximada,
  raizQuadradaPerfeita,
} from "./math";
import { montarProva, montarPromptIA } from "./prova";
import { criarRng, hashSeed } from "./rng";
import { gerarHistoria } from "./story";

describe("rng com seed", () => {
  it("mesma seed produz a mesma sequência; seed diferente produz outra", () => {
    const a = criarRng("turma-9a-marco");
    const b = criarRng("turma-9a-marco");
    const c = criarRng("turma-9b-marco");
    const seqA = [a(), a(), a()];
    const seqB = [b(), b(), b()];
    const seqC = [c(), c(), c()];
    expect(seqA).toEqual(seqB);
    expect(seqA).not.toEqual(seqC);
    expect(hashSeed("turma-9a-marco")).not.toBe(hashSeed("turma-9b-marco"));
  });
});

describe("geradores de matemática", () => {
  it("raiz quadrada perfeita: resposta ao quadrado devolve o radicando", () => {
    for (let s = 0; s < 30; s += 1) {
      const q = raizQuadradaPerfeita(criarRng(`s${s}`), "x");
      const n = Number(q.statement.match(/de (\d+)/)?.[1]);
      expect(Number(q.answer) ** 2).toBe(n);
    }
  });

  it("raiz aproximada: resposta está a menos de 0,01 do valor real", () => {
    for (let s = 0; s < 30; s += 1) {
      const q = raizQuadradaAproximada(criarRng(`s${s}`), "x");
      const n = Number(q.statement.match(/√(\d+)/)?.[1]);
      const r = Number(q.answer.replace(",", "."));
      expect(Math.abs(r - Math.sqrt(n))).toBeLessThan(0.01);
    }
  });

  it("quadrado perfeito, perímetro e área conferem", () => {
    for (let s = 0; s < 30; s += 1) {
      const rng = criarRng(`s${s}`);
      const quad = quadradoPerfeito(rng, "x");
      const base = Number(quad.statement.match(/^Quanto vale (\d+)/)?.[1]);
      expect(Number(quad.answer)).toBe(base * base);

      const per = perimetroTriangulo(rng, "x");
      const lados = [...per.statement.matchAll(/(\d+) cm/g)].map((m) => Number(m[1]));
      expect(per.answer).toBe(`${lados[0] + lados[1] + lados[2]} cm`);

      const area = areaRetangulo(rng, "x");
      const medidas = [...area.statement.matchAll(/(\d+) m/g)].map((m) => Number(m[1]));
      expect(area.answer).toBe(`${medidas[0] * medidas[1]} m²`);
    }
  });

  it("Pitágoras: a² + b² = c² nos catetos do enunciado", () => {
    for (let s = 0; s < 30; s += 1) {
      const q = pitagoras(criarRng(`s${s}`), "x");
      const nums = [...q.statement.matchAll(/(\d+) cm/g)].map((m) => Number(m[1]));
      const hip = Number(q.answer.replace(" cm", ""));
      expect(nums[0] ** 2 + nums[1] ** 2).toBe(hip ** 2);
    }
  });

  it("fração simplificada não tem divisor comum maior que 1", () => {
    for (let s = 0; s < 30; s += 1) {
      const q = fracaoSimplificar(criarRng(`s${s}`), "x");
      const [a, b] = q.answer.split("/").map(Number);
      let x = a;
      let y = b;
      while (y !== 0) [x, y] = [y, x % y];
      expect(x).toBe(1);
    }
  });

  it("gerarMatematica devolve enunciados únicos e determinísticos por seed", () => {
    const p1 = gerarMatematica(criarRng("seed-1"), 8);
    const p2 = gerarMatematica(criarRng("seed-1"), 8);
    const p3 = gerarMatematica(criarRng("seed-2"), 8);
    expect(p1).toEqual(p2);
    expect(p1.map((q) => q.statement)).not.toEqual(p3.map((q) => q.statement));
    expect(new Set(p1.map((q) => q.statement)).size).toBe(8);
  });
});

describe("história com perguntas derivadas dos fatos", () => {
  it("toda resposta aparece literalmente no texto", () => {
    for (let s = 0; s < 30; s += 1) {
      const historia = gerarHistoria(criarRng(`seed-${s}`), "Ana");
      const texto = historia.paragraphs.join(" ");
      for (const pergunta of historia.questions) {
        expect(texto, `${pergunta.question} -> ${pergunta.answer}`).toContain(pergunta.answer);
      }
    }
  });

  it("seed diferente muda ao menos um fato", () => {
    const fatos = new Set<string>();
    for (let s = 0; s < 20; s += 1) {
      fatos.add(JSON.stringify(gerarHistoria(criarRng(`h${s}`), "Ana").facts));
    }
    expect(fatos.size).toBeGreaterThan(10);
  });
});

describe("montarProva e prompt de IA", () => {
  const opcoes = { seed: "9a-marco-versao-b", quantidadeMatematica: 6, incluirHistoria: true, protagonista: "Ana" };

  it("prova é reprodutível pela seed", () => {
    expect(montarProva(opcoes)).toEqual(montarProva(opcoes));
  });

  it("prompt de IA externo pede prova e gabarito separados, sem rodar no app", () => {
    const prompt = montarPromptIA(opcoes);
    expect(prompt).toContain("GABARITO");
    expect(prompt).toContain("6 exercícios");
    expect(prompt).toContain("Ana");
  });
});
