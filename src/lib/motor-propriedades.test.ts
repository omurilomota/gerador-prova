import { describe, expect, it } from "vitest";
import { gerarItensEnemMatematica } from "./enem-math";
import {
  GERADORES,
  PI_USADO,
  gerarPorTemasComAviso,
  type Difficulty,
  type Question,
} from "./math";
import { criarRng } from "./rng";

function fmt(valor: number): string {
  return Number.isInteger(valor) ? String(valor) : valor.toFixed(1).replace(".", ",");
}

function mdc(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) [x, y] = [y, x % y];
  return x;
}

function num(q: Question, chave: string): number {
  const valor = q.params?.[chave];
  expect(typeof valor, `${q.kind}: params.${chave} ausente`).not.toBe("undefined");
  return Number(valor);
}

function ladosDe(q: Question): number[] {
  const valor = q.params?.lados;
  expect(Array.isArray(valor), `${q.kind}: params.lados ausente`).toBe(true);
  return [...(valor as number[])];
}

function conferirDesigualdade(lados: number[]): void {
  expect(lados).toHaveLength(3);
  const [a, b, c] = lados;
  expect(a + b).toBeGreaterThan(c);
  expect(a + c).toBeGreaterThan(b);
  expect(b + c).toBeGreaterThan(a);
}

function conferirPorKind(kind: string, q: Question): void {
  expect(q.params, `${kind}: params presente`).toBeDefined();
  switch (kind) {
    case "raiz-quadrada-perfeita": {
      const k = num(q, "k");
      const n = num(q, "n");
      expect(k * k).toBe(n);
      expect(q.answer).toBe(String(k));
      break;
    }
    case "raiz-quadrada-aproximada": {
      const n = num(q, "n");
      expect(q.answer).toBe(Math.sqrt(n).toFixed(2).replace(".", ","));
      break;
    }
    case "quadrado-perfeito": {
      const n = num(q, "n");
      expect(q.answer).toBe(String(n * n));
      break;
    }
    case "pitagoras": {
      const a = num(q, "a");
      const b = num(q, "b");
      const c = num(q, "c");
      expect(a * a + b * b).toBe(c * c);
      conferirDesigualdade([a, b, c]);
      expect(q.answer).toBe(`${c} cm`);
      expect(q.figure?.type).toBe("triangle");
      if (q.figure?.type === "triangle") {
        expect(q.figure.sides).toEqual([a, b, c]);
        expect(q.figure.right).toBe(true);
      }
      break;
    }
    case "classificacao-triangulo": {
      const lados = ladosDe(q);
      conferirDesigualdade(lados);
      const [a, b, c] = lados;
      const tipoEsperado =
        a === b && b === c ? "equilatero" : a === b || b === c || a === c ? "isosceles" : "escaleno";
      const respostaEsperada =
        tipoEsperado === "equilatero" ? "Equilátero" : tipoEsperado === "isosceles" ? "Isósceles" : "Escaleno";
      expect(String(q.params?.tipo)).toBe(tipoEsperado);
      expect(q.answer).toBe(respostaEsperada);
      expect(q.figure?.type).toBe("triangle");
      if (q.figure?.type === "triangle") {
        expect(q.figure.sides).toEqual(lados);
        conferirDesigualdade([...q.figure.sides]);
      }
      break;
    }
    case "perimetro-triangulo": {
      const a = num(q, "a");
      const b = num(q, "b");
      const c = num(q, "c");
      const lados = ladosDe(q);
      expect(lados).toEqual([a, b, c]);
      conferirDesigualdade(lados);
      expect(q.answer).toBe(`${a + b + c} cm`);
      expect(q.figure?.type).toBe("triangle");
      if (q.figure?.type === "triangle") {
        expect(q.figure.sides).toEqual([a, b, c]);
        conferirDesigualdade([...q.figure.sides]);
      }
      break;
    }
    case "area-triangulo": {
      const base = num(q, "base");
      const altura = num(q, "altura");
      expect(q.answer).toBe(`${fmt((base * altura) / 2)} cm²`);
      break;
    }
    case "angulo-triangulo": {
      const a = num(q, "a");
      const b = num(q, "b");
      const c = num(q, "c");
      expect(a + b + c).toBe(180);
      expect(c).toBeGreaterThan(0);
      expect(q.answer).toBe(`${c}°`);
      break;
    }
    case "area-retangulo": {
      const base = num(q, "base");
      const altura = num(q, "altura");
      expect(q.answer).toBe(`${base * altura} m²`);
      expect(q.figure?.type).toBe("rectangle");
      if (q.figure?.type === "rectangle") {
        expect(q.figure.base).toBe(base);
        expect(q.figure.height).toBe(altura);
      }
      break;
    }
    case "perimetro-retangulo": {
      const base = num(q, "base");
      const altura = num(q, "altura");
      expect(q.answer).toBe(`${2 * (base + altura)} cm`);
      expect(q.figure?.type).toBe("rectangle");
      if (q.figure?.type === "rectangle") {
        expect(q.figure.base).toBe(base);
        expect(q.figure.height).toBe(altura);
      }
      break;
    }
    case "area-paralelogramo": {
      const base = num(q, "base");
      const altura = num(q, "altura");
      expect(q.answer).toBe(`${base * altura} cm²`);
      break;
    }
    case "area-trapezio": {
      const maior = num(q, "maior");
      const menor = num(q, "menor");
      const altura = num(q, "altura");
      expect(num(q, "baseMaior")).toBe(maior);
      expect(num(q, "baseMenor")).toBe(menor);
      expect(menor).toBeGreaterThan(0);
      expect(q.answer).toBe(`${fmt(((maior + menor) * altura) / 2)} cm²`);
      break;
    }
    case "circulo": {
      const raio = num(q, "raio");
      const formula = String(q.params?.formula);
      expect(PI_USADO).toBe(3.14);
      expect(["area", "perimetro"]).toContain(formula);
      const valor = formula === "area" ? 3.14 * raio * raio : 2 * 3.14 * raio;
      expect(q.answer).toBe(`${valor.toFixed(2).replace(".", ",")} ${formula === "area" ? "cm²" : "cm"}`);
      expect(q.figure?.type).toBe("circle");
      if (q.figure?.type === "circle") {
        expect(q.figure.radius).toBe(raio);
      }
      break;
    }
    case "fracao-simplificar": {
      const numParams = num(q, "num");
      const denParams = num(q, "den");
      expect(denParams).toBeGreaterThan(0);
      const partes = q.answer.split("/");
      expect(partes).toHaveLength(2);
      const numResposta = Number(partes[0]);
      const denResposta = Number(partes[1]);
      expect(mdc(numResposta, denResposta)).toBe(1);
      expect(numResposta * denParams).toBe(numParams * denResposta);
      expect(q.figure?.type).toBe("fraction");
      if (q.figure?.type === "fraction") {
        expect(q.figure.numerator).toBe(numResposta);
        expect(q.figure.denominator).toBe(denResposta);
      }
      break;
    }
    case "porcentagem": {
      const percentual = num(q, "percentual");
      const base = num(q, "base");
      expect(q.answer).toBe(fmt((base * percentual) / 100));
      break;
    }
    case "equacao-1-grau": {
      const a = num(q, "a");
      const b = num(q, "b");
      const x = num(q, "x");
      const resultado = num(q, "resultado");
      expect(a * x + b).toBe(resultado);
      expect(q.answer).toBe(`x = ${x}`);
      break;
    }
    default:
      expect(kind, `kind sem conferência: ${kind}`).toBe("__kind_conferido__");
  }
}

const DIFICULDADES: Difficulty[] = ["facil", "medio", "desafio"];

describe("propriedades do motor: params sustentam answer/solution/figure", () => {
  for (const kind of Object.keys(GERADORES)) {
    for (const dif of DIFICULDADES) {
      it(`${kind} / ${dif}: 200 seeds conferem recomputando de params`, () => {
        const gerador = GERADORES[kind];
        for (let s = 0; s < 200; s += 1) {
          const q = gerador(criarRng(`prop-${kind}-${dif}-${s}`), "prop", dif);
          expect(q.kind).toBe(kind);
          conferirPorKind(kind, q);
        }
      });
    }
  }
});

describe("quantidade garantida ou avisada", () => {
  it("avisa quando faltam enunciados únicos, sem duplicar em silêncio", () => {
    // Fácil/círculo: raio 2–6 × 2 fórmulas = 10 enunciados únicos possíveis.
    const { questoes, avisos } = gerarPorTemasComAviso(
      criarRng("prop-aviso"),
      [{ tema: "circulo", quantidade: 15 }],
      "facil",
    );
    expect(questoes).toHaveLength(10);
    expect(new Set(questoes.map((q) => q.statement)).size).toBe(questoes.length);
    expect(avisos).toEqual(["tema circulo: pedidas 15, geradas 10 sem repetir enunciado"]);
  });

  it("não avisa quando gera a quantidade pedida", () => {
    const { questoes, avisos } = gerarPorTemasComAviso(
      criarRng("prop-ok"),
      [{ tema: "pitagoras", quantidade: 3 }],
      "medio",
    );
    expect(questoes).toHaveLength(3);
    expect(avisos).toEqual([]);
  });
});

function inteirosDoTexto(texto: string): number[] {
  const saida: number[] = [];
  let atual = "";
  for (const ch of texto) {
    if (ch >= "0" && ch <= "9") {
      atual += ch;
    } else if (atual) {
      saida.push(Number(atual));
      atual = "";
    }
  }
  if (atual) saida.push(Number(atual));
  return saida;
}

describe("ração em gramas (ENEM)", () => {
  it("correta é aves × gramas/dia × dias, em gramas inteiras", () => {
    const itens = gerarItensEnemMatematica(criarRng("prop-racao"), 40, "enem");
    const deRacao = itens.filter((i) => i.tema === "Proporção e consumo diário");
    expect(deRacao.length).toBeGreaterThan(0);
    for (const item of deRacao) {
      const [aves, porDia] = inteirosDoTexto(item.contexto);
      const [dias] = inteirosDoTexto(item.enunciado);
      expect(porDia).toBeGreaterThanOrEqual(100);
      expect(porDia).toBeLessThanOrEqual(150);
      const total = aves * porDia * dias;
      expect(item.corretaTexto).toBe(`${total} g`);
      const valores = item.alternativas.map((a) => Number(a.slice(0, -2)));
      expect(valores).toContain(total);
      expect(valores).toContain(aves * porDia);
      expect(valores).toContain(porDia * dias);
      expect(valores).toContain(Math.round(total / 1000));
      for (const texto of item.alternativas) expect(texto.endsWith(" g")).toBe(true);
    }
  });
});
