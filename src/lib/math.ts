import { embaralhar, inteiro, type Rng } from "./rng";

export type Question = {
  id: string;
  kind: string;
  label: string;
  statement: string;
  answer: string;
  solution: string;
};

function mdc(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

export function raizQuadradaPerfeita(rng: Rng, id: string): Question {
  const k = inteiro(rng, 3, 15);
  const n = k * k;
  return {
    id,
    kind: "raiz-quadrada-perfeita",
    label: "Raiz quadrada exata",
    statement: `Calcule a raiz quadrada de ${n}.`,
    answer: String(k),
    solution: `√${n} = ${k}, porque ${k} × ${k} = ${n}.`,
  };
}

export function raizQuadradaAproximada(rng: Rng, id: string): Question {
  let n = inteiro(rng, 10, 200);
  while (Number.isInteger(Math.sqrt(n))) n += 1;
  const valor = Math.sqrt(n);
  return {
    id,
    kind: "raiz-quadrada-aproximada",
    label: "Raiz quadrada aproximada",
    statement: `Aproxime √${n} com duas casas decimais.`,
    answer: valor.toFixed(2).replace(".", ","),
    solution: `${Math.floor(valor)}² = ${Math.floor(valor) ** 2} e ${Math.ceil(valor)}² = ${Math.ceil(valor) ** 2}; logo, √${n} ≈ ${valor.toFixed(2).replace(".", ",")}.`,
  };
}

export function quadradoPerfeito(rng: Rng, id: string): Question {
  const n = inteiro(rng, 3, 20);
  return {
    id,
    kind: "quadrado-perfeito",
    label: "Quadrado perfeito",
    statement: `Quanto vale ${n}² (n ao quadrado)?`,
    answer: String(n * n),
    solution: `${n}² = ${n} × ${n} = ${n * n}.`,
  };
}

export function pitagoras(rng: Rng, id: string): Question {
  const m = inteiro(rng, 3, 7);
  const n = inteiro(rng, 1, m - 1);
  const a = m * m - n * n;
  const b = 2 * m * n;
  const c = m * m + n * n;
  return {
    id,
    kind: "pitagoras",
    label: "Teorema de Pitágoras",
    statement: `Um triângulo retângulo tem catetos de ${a} cm e ${b} cm. Quanto mede a hipotenusa?`,
    answer: `${c} cm`,
    solution: `h² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, então h = ${c} cm.`,
  };
}

export function perimetroTriangulo(rng: Rng, id: string): Question {
  const a = inteiro(rng, 3, 15);
  const b = inteiro(rng, 3, 15);
  const c = inteiro(rng, 3, 15);
  return {
    id,
    kind: "perimetro-triangulo",
    label: "Perímetro de triângulo",
    statement: `Os lados de um triângulo medem ${a} cm, ${b} cm e ${c} cm. Qual é o perímetro?`,
    answer: `${a + b + c} cm`,
    solution: `Perímetro = ${a} + ${b} + ${c} = ${a + b + c} cm.`,
  };
}

export function areaRetangulo(rng: Rng, id: string): Question {
  const base = inteiro(rng, 3, 15);
  const altura = inteiro(rng, 2, 12);
  return {
    id,
    kind: "area-retangulo",
    label: "Área de retângulo",
    statement: `Um terreno retangular mede ${base} m de comprimento por ${altura} m de largura. Qual é a área?`,
    answer: `${base * altura} m²`,
    solution: `Área = base × altura = ${base} × ${altura} = ${base * altura} m².`,
  };
}

export function fracaoSimplificar(rng: Rng, id: string): Question {
  const g = inteiro(rng, 2, 6);
  const a = inteiro(rng, 1, 9);
  const b = inteiro(rng, a + 1, 12);
  const div = mdc(a, b) === 1 ? g : g;
  const num = a * div;
  const den = b * div;
  const reduzida = mdc(num, den);
  return {
    id,
    kind: "fracao-simplificar",
    label: "Simplificar fração",
    statement: `Simplifique a fração ${num}/${den} ao máximo.`,
    answer: `${num / reduzida}/${den / reduzida}`,
    solution: `Dividindo numerador e denominador por ${reduzida}: ${num}/${den} = ${num / reduzida}/${den / reduzida}.`,
  };
}

export function porcentagem(rng: Rng, id: string): Question {
  const percentual = escolherMultiplo(rng);
  const base = inteiro(rng, 100, 900);
  const valor = (base * percentual) / 100;
  return {
    id,
    kind: "porcentagem",
    label: "Porcentagem",
    statement: `Quanto vale ${percentual}% de ${base}?`,
    answer: valor % 1 === 0 ? String(valor) : valor.toFixed(1).replace(".", ","),
    solution: `${base} × ${percentual} ÷ 100 = ${valor % 1 === 0 ? valor : valor.toFixed(1).replace(".", ",")}.`,
  };
}

function escolherMultiplo(rng: Rng): number {
  const opcoes = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75];
  return opcoes[inteiro(rng, 0, opcoes.length - 1)];
}

const GERADORES: Array<(rng: Rng, id: string) => Question> = [
  raizQuadradaPerfeita,
  raizQuadradaAproximada,
  quadradoPerfeito,
  pitagoras,
  perimetroTriangulo,
  areaRetangulo,
  fracaoSimplificar,
  porcentagem,
];

export const TEMAS_MATEMATICA = GERADORES.map((g) => g.name);

/** Gera `quantidade` questões únicas (enunciados distintos), ciclando temas embaralhados. */
export function gerarMatematica(rng: Rng, quantidade: number): Question[] {
  const questoes: Question[] = [];
  const enunciados = new Set<string>();
  let ordem = embaralhar(rng, GERADORES);
  let cursor = 0;

  while (questoes.length < quantidade) {
    if (cursor >= ordem.length) {
      ordem = embaralhar(rng, GERADORES);
      cursor = 0;
    }
    const gerador = ordem[cursor];
    cursor += 1;
    const candidata = gerador(rng, `m${questoes.length + 1}`);
    if (!enunciados.has(candidata.statement)) {
      enunciados.add(candidata.statement);
      questoes.push(candidata);
    }
  }
  return questoes;
}
