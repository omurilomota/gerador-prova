import { describe, expect, it } from "vitest";
import {
  areaRetangulo,
  classificacaoTriangulo,
  fracaoSimplificar,
  gerarMatematica,
  gerarPorTemas,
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
  const opcoes = {
    seed: "9a-marco-versao-b",
    selecao: [
      { tema: "pitagoras", quantidade: 2 },
      { tema: "raiz-quadrada-perfeita", quantidade: 2 },
      { tema: "area-retangulo", quantidade: 1 },
    ],
    dificuldade: "medio" as const,
    incluirHistoria: true,
    historia: { protagonista: "Ana" },
  };

  it("prova é reprodutível pela seed", () => {
    expect(montarProva(opcoes)).toEqual(montarProva(opcoes));
  });

  it("prompt de IA externo pede prova e gabarito separados, sem rodar no app", () => {
    const prompt = montarPromptIA(opcoes);
    expect(prompt).toContain("GABARITO");
    expect(prompt).toContain("Triângulo retângulo (Pitágoras) ×2");
    expect(prompt).toContain("Ana");
  });

  it("prompt tem estrutura separada: papel, contexto, objetivo, tarefa, regras e formato", () => {
    const prompt = montarPromptIA(opcoes, {
      objetivo: "diagnóstico antes da unidade de geometria",
      formato: "só as questões numeradas",
      turma: "9º ano B",
      tempo: "50 min",
      observacoes: "sem calculadora",
    });
    for (const bloco of ["PAPEL:", "CONTEXTO:", "OBJETIVO", "TAREFA:", "REGRAS:", "COMO DEVE VOLTAR"]) {
      expect(prompt).toContain(bloco);
    }
    expect(prompt).toContain("diagnóstico antes da unidade de geometria");
    expect(prompt).toContain("9º ano B");
    expect(prompt).toContain("sem calculadora");
  });
});

describe("v2: seleção por tema, figura e história travada", () => {
  it("gera exatamente a seleção pedida, por tema", () => {
    const prova = gerarPorTemas(criarRng("sel-1"), [
      { tema: "pitagoras", quantidade: 2 },
      { tema: "circulo", quantidade: 3 },
    ]);
    expect(prova).toHaveLength(5);
    expect(prova.filter((q) => q.kind === "pitagoras")).toHaveLength(2);
    expect(prova.filter((q) => q.kind === "circulo")).toHaveLength(3);
  });

  it("figura do Pitágoras carrega lados coerentes com a²+b²=c²", () => {
    for (let s = 0; s < 20; s += 1) {
      const q = pitagoras(criarRng(`f${s}`), "x");
      expect(q.figure?.type).toBe("triangle");
      if (q.figure?.type === "triangle") {
        const [a, b, c] = q.figure.sides;
        expect(a * a + b * b).toBe(c * c);
        expect(q.figure.right).toBe(true);
      }
    }
  });

  it("classificação de triângulo confere com os lados da figura", () => {
    for (let s = 0; s < 20; s += 1) {
      const q = classificacaoTriangulo(criarRng(`c${s}`), "x");
      if (q.figure?.type === "triangle") {
        const [a, b, c] = q.figure.sides;
        const esperado = a === b && b === c ? "Equilátero" : a === b || b === c || a === c ? "Isósceles" : "Escaleno";
        expect(q.answer).toBe(esperado);
      }
    }
  });

  it("história respeita fatos travados pelo professor", () => {
    const historia = gerarHistoria(criarRng("fixo"), {
      protagonista: "Ana",
      idade: 9,
      corVestido: "azul",
      lugar: "uma caverna",
      amigoNome: "Léo",
    });
    expect(historia.facts.idade).toBe("9 anos");
    expect(historia.facts.corVestido).toBe("azul");
    expect(historia.facts.lugar).toBe("uma caverna");
    expect(historia.facts.amigo).toBe("Léo");
    const texto = historia.paragraphs.join(" ");
    for (const pergunta of historia.questions) expect(texto).toContain(pergunta.answer);
  });
});
