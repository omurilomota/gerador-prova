import { embaralhar, inteiro, type Rng } from "./rng";

export type Difficulty = "facil" | "medio" | "desafio";

/** Valor de π que o enunciado manda usar — cálculo e resolução usam o mesmo. */
export const PI_USADO = 3.14;

export type FigureData =
  | { type: "triangle"; sides: [number, number, number]; right: boolean }
  | { type: "rectangle"; base: number; height: number }
  | { type: "circle"; radius: number }
  | { type: "fraction"; numerator: number; denominator: number };

export type Question = {
  id: string;
  kind: string;
  label: string;
  statement: string;
  answer: string;
  solution: string;
  figure?: FigureData;
  params?: Record<string, number | string | boolean | number[]>;
};

type Generator = (rng: Rng, id: string, difficulty?: Difficulty) => Question;
type Faixa = [number, number];

function faixa(rng: Rng, difficulty: Difficulty, facil: Faixa, medio: Faixa, desafio: Faixa): number {
  const [min, max] = difficulty === "facil" ? facil : difficulty === "desafio" ? desafio : medio;
  return inteiro(rng, min, max);
}

function fmt(valor: number): string {
  return Number.isInteger(valor) ? String(valor) : valor.toFixed(1).replace(".", ",");
}

function mdc(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) [x, y] = [y, x % y];
  return x;
}

export function raizQuadradaPerfeita(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const k = faixa(rng, difficulty, [2, 9], [3, 15], [6, 25]);
  const n = k * k;
  return {
    id,
    kind: "raiz-quadrada-perfeita",
    label: "Raiz quadrada exata",
    statement: `Calcule a raiz quadrada de ${n}.`,
    answer: String(k),
    solution: `√${n} = ${k}, porque ${k} × ${k} = ${n}.`,
    params: { k, n },
  };
}

export function raizQuadradaAproximada(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  let n = faixa(rng, difficulty, [10, 60], [10, 200], [50, 500]);
  while (Number.isInteger(Math.sqrt(n))) n += 1;
  const valor = Math.sqrt(n);
  return {
    id,
    kind: "raiz-quadrada-aproximada",
    label: "Raiz quadrada aproximada",
    statement: `Aproxime √${n} com duas casas decimais.`,
    answer: valor.toFixed(2).replace(".", ","),
    solution: `${Math.floor(valor)}² = ${Math.floor(valor) ** 2} e ${Math.ceil(valor)}² = ${Math.ceil(valor) ** 2}; logo, √${n} ≈ ${valor.toFixed(2).replace(".", ",")}.`,
    params: { n },
  };
}

export function quadradoPerfeito(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const n = faixa(rng, difficulty, [2, 10], [3, 20], [6, 30]);
  return {
    id,
    kind: "quadrado-perfeito",
    label: "Quadrado perfeito",
    statement: `Quanto vale ${n}² (n ao quadrado)?`,
    answer: String(n * n),
    solution: `${n}² = ${n} × ${n} = ${n * n}.`,
    params: { n },
  };
}

export function pitagoras(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const m = faixa(rng, difficulty, [2, 4], [3, 7], [4, 10]);
  const n = inteiro(rng, 1, m - 1);
  const a = m * m - n * n;
  const b = 2 * m * n;
  const c = m * m + n * n;
  return {
    id,
    kind: "pitagoras",
    label: "Teorema de Pitágoras (triângulo retângulo)",
    statement: `Um triângulo retângulo tem catetos de ${a} cm e ${b} cm. Quanto mede a hipotenusa?`,
    answer: `${c} cm`,
    solution: `h² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, então h = ${c} cm.`,
    figure: { type: "triangle", sides: [a, b, c], right: true },
    params: { a, b, c },
  };
}

export function classificacaoTriangulo(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const tipo = (["equilatero", "isosceles", "escaleno"] as const)[inteiro(rng, 0, 2)];
  const s = faixa(rng, difficulty, [3, 8], [4, 12], [6, 20]);
  let lados: [number, number, number];
  if (tipo === "equilatero") {
    lados = [s, s, s];
  } else if (tipo === "isosceles") {
    // t ≠ s, t ≥ 2 e t < 2s: garante s + s > t (e s + t > s) por construção.
    let t = inteiro(rng, 2, 2 * s - 1);
    while (t === s) t = inteiro(rng, 2, 2 * s - 1);
    lados = [s, s, t];
  } else {
    // Escaleno por rejeição, mantendo a faixa da dificuldade: lados distintos
    // E desigualdade triangular nas três comparações.
    let x = faixa(rng, difficulty, [3, 8], [4, 12], [6, 20]);
    let y = faixa(rng, difficulty, [3, 8], [4, 12], [6, 20]);
    let z = faixa(rng, difficulty, [3, 8], [4, 12], [6, 20]);
    let tentativas = 0;
    while (
      (x === y || y === z || x === z || x + y <= z || x + z <= y || y + z <= x) &&
      tentativas < 1000
    ) {
      tentativas += 1;
      x = faixa(rng, difficulty, [3, 8], [4, 12], [6, 20]);
      y = faixa(rng, difficulty, [3, 8], [4, 12], [6, 20]);
      z = faixa(rng, difficulty, [3, 8], [4, 12], [6, 20]);
    }
    if (x === y || y === z || x === z || x + y <= z || x + z <= y || y + z <= x) {
      // Fallback determinístico (quase nunca alcançado): distintos e válidos.
      lados = [s, s + 1, s + 2];
    } else {
      lados = [x, y, z];
    }
  }
  const resposta = tipo === "equilatero" ? "Equilátero" : tipo === "isosceles" ? "Isósceles" : "Escaleno";
  const motivo =
    tipo === "equilatero"
      ? "os três lados têm a mesma medida"
      : tipo === "isosceles"
        ? "dois lados têm a mesma medida"
        : "os três lados têm medidas diferentes";
  return {
    id,
    kind: "classificacao-triangulo",
    label: "Classificação de triângulos",
    statement: `Um triângulo tem lados de ${lados[0]} cm, ${lados[1]} cm e ${lados[2]} cm. Como ele se classifica quanto aos lados?`,
    answer: resposta,
    solution: `${resposta}, porque ${motivo}.`,
    figure: { type: "triangle", sides: lados, right: false },
    params: { lados: [...lados], tipo },
  };
}

export function perimetroTriangulo(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const a = faixa(rng, difficulty, [2, 9], [3, 15], [8, 30]);
  const b = faixa(rng, difficulty, [2, 9], [3, 15], [8, 30]);
  // c estritamente entre |a − b| e a + b: desigualdade triangular garantida.
  const c = inteiro(rng, Math.abs(a - b) + 1, a + b - 1);
  return {
    id,
    kind: "perimetro-triangulo",
    label: "Perímetro de triângulo",
    statement: `Os lados de um triângulo medem ${a} cm, ${b} cm e ${c} cm. Qual é o perímetro?`,
    answer: `${a + b + c} cm`,
    solution: `Perímetro = ${a} + ${b} + ${c} = ${a + b + c} cm.`,
    figure: { type: "triangle", sides: [a, b, c], right: false },
    params: { a, b, c, lados: [a, b, c] },
  };
}

export function areaTriangulo(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const base = faixa(rng, difficulty, [4, 12], [6, 20], [10, 40]);
  const altura = faixa(rng, difficulty, [3, 10], [4, 16], [8, 30]);
  const area = (base * altura) / 2;
  return {
    id,
    kind: "area-triangulo",
    label: "Área de triângulo",
    statement: `Um triângulo tem base de ${base} cm e altura de ${altura} cm. Qual é a área?`,
    answer: `${fmt(area)} cm²`,
    solution: `Área = (base × altura) ÷ 2 = (${base} × ${altura}) ÷ 2 = ${fmt(area)} cm².`,
    params: { base, altura },
  };
}

export function anguloTriangulo(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const a = faixa(rng, difficulty, [20, 70], [25, 100], [30, 120]);
  const b = Math.min(faixa(rng, difficulty, [15, 50], [20, 80], [25, 100]), 170 - a);
  const c = 180 - a - b;
  return {
    id,
    kind: "angulo-triangulo",
    label: "Ângulos internos do triângulo",
    statement: `Dois ângulos internos de um triângulo medem ${a}° e ${b}°. Quanto mede o terceiro ângulo?`,
    answer: `${c}°`,
    solution: `A soma dos ângulos internos é 180°: 180 − ${a} − ${b} = ${c}°.`,
    params: { a, b, c },
  };
}

export function areaRetangulo(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const base = faixa(rng, difficulty, [3, 10], [3, 15], [8, 30]);
  const altura = faixa(rng, difficulty, [2, 8], [2, 12], [6, 25]);
  return {
    id,
    kind: "area-retangulo",
    label: "Área de retângulo",
    statement: `Um terreno retangular mede ${base} m de comprimento por ${altura} m de largura. Qual é a área?`,
    answer: `${base * altura} m²`,
    solution: `Área = base × altura = ${base} × ${altura} = ${base * altura} m².`,
    figure: { type: "rectangle", base, height: altura },
    params: { base, altura },
  };
}

export function perimetroRetangulo(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const base = faixa(rng, difficulty, [3, 10], [4, 18], [10, 40]);
  const altura = faixa(rng, difficulty, [2, 8], [3, 14], [8, 30]);
  return {
    id,
    kind: "perimetro-retangulo",
    label: "Perímetro de retângulo",
    statement: `Um retângulo mede ${base} cm de comprimento por ${altura} cm de largura. Qual é o perímetro?`,
    answer: `${2 * (base + altura)} cm`,
    solution: `Perímetro = 2 × (${base} + ${altura}) = ${2 * (base + altura)} cm.`,
    figure: { type: "rectangle", base, height: altura },
    params: { base, altura },
  };
}

export function areaParalelogramo(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const base = faixa(rng, difficulty, [4, 12], [6, 20], [10, 40]);
  const altura = faixa(rng, difficulty, [3, 10], [4, 16], [8, 30]);
  return {
    id,
    kind: "area-paralelogramo",
    label: "Área de paralelogramo",
    statement: `Um paralelogramo tem base de ${base} cm e altura de ${altura} cm. Qual é a área?`,
    answer: `${base * altura} cm²`,
    solution: `Área = base × altura = ${base} × ${altura} = ${base * altura} cm².`,
    params: { base, altura },
  };
}

export function areaTrapezio(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const maior = faixa(rng, difficulty, [8, 16], [10, 24], [16, 40]);
  const menor = Math.max(2, maior - faixa(rng, difficulty, [2, 6], [2, 10], [4, 16]));
  const altura = faixa(rng, difficulty, [3, 8], [4, 12], [6, 20]);
  const area = ((maior + menor) * altura) / 2;
  return {
    id,
    kind: "area-trapezio",
    label: "Área de trapézio",
    statement: `Um trapézio tem bases de ${maior} cm e ${menor} cm e altura de ${altura} cm. Qual é a área?`,
    answer: `${fmt(area)} cm²`,
    solution: `Área = (base maior + base menor) × altura ÷ 2 = (${maior} + ${menor}) × ${altura} ÷ 2 = ${fmt(area)} cm².`,
    params: { maior, menor, altura, baseMaior: maior, baseMenor: menor },
  };
}

export function circulo(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const raio = faixa(rng, difficulty, [2, 6], [3, 10], [5, 20]);
  const querArea = rng() > 0.5;
  const formula = querArea ? "area" : "perimetro";
  const valor = querArea ? PI_USADO * raio * raio : 2 * PI_USADO * raio;
  const texto = valor.toFixed(2).replace(".", ",");
  const textoPi = PI_USADO.toFixed(2).replace(".", ",");
  return {
    id,
    kind: "circulo",
    label: querArea ? "Área do círculo" : "Perímetro do círculo",
    statement: querArea
      ? `Calcule a área de um círculo de raio ${raio} cm (use π ≈ 3,14).`
      : `Calcule o perímetro de uma circunferência de raio ${raio} cm (use π ≈ 3,14).`,
    answer: `${texto} ${querArea ? "cm²" : "cm"}`,
    solution: querArea
      ? `Área = π × r² = ${textoPi} × ${raio}² ≈ ${texto} cm².`
      : `Perímetro = 2 × π × r = 2 × ${textoPi} × ${raio} ≈ ${texto} cm.`,
    figure: { type: "circle", radius: raio },
    params: { raio, formula },
  };
}

export function fracaoSimplificar(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const g = faixa(rng, difficulty, [2, 4], [2, 6], [3, 9]);
  const a = faixa(rng, difficulty, [1, 6], [1, 9], [2, 14]);
  const b = inteiro(rng, a + 1, a + faixa(rng, difficulty, [3, 6], [4, 10], [6, 16]));
  const num = a * g;
  const den = b * g;
  const d = mdc(num, den);
  return {
    id,
    kind: "fracao-simplificar",
    label: "Simplificar fração",
    statement: `Simplifique a fração ${num}/${den} ao máximo.`,
    answer: `${num / d}/${den / d}`,
    solution: `Dividindo numerador e denominador por ${d}: ${num}/${den} = ${num / d}/${den / d}.`,
    figure: { type: "fraction", numerator: num / d, denominator: den / d },
    params: { num, den },
  };
}

export function porcentagem(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const opcoes =
    difficulty === "facil" ? [10, 20, 25, 50] : difficulty === "desafio" ? [15, 35, 45, 65, 75, 85] : [5, 10, 15, 20, 25, 30, 40, 50, 60, 75];
  const percentual = opcoes[inteiro(rng, 0, opcoes.length - 1)];
  const base = inteiro(rng, 1, difficulty === "desafio" ? 12 : 9) * 100;
  const valor = (base * percentual) / 100;
  return {
    id,
    kind: "porcentagem",
    label: "Porcentagem",
    statement: `Quanto vale ${percentual}% de ${base}?`,
    answer: fmt(valor),
    solution: `${base} × ${percentual} ÷ 100 = ${fmt(valor)}.`,
    params: { percentual, base },
  };
}

export function equacaoPrimeiroGrau(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const x = faixa(rng, difficulty, [2, 9], [3, 15], [6, 30]);
  const a = faixa(rng, difficulty, [2, 5], [2, 9], [3, 15]);
  const b = faixa(rng, difficulty, [1, 9], [2, 20], [5, 40]);
  return {
    id,
    kind: "equacao-1-grau",
    label: "Equação do 1º grau",
    statement: `Resolva a equação: ${a}x + ${b} = ${a * x + b}.`,
    answer: `x = ${x}`,
    solution: `${a}x = ${a * x + b} − ${b} = ${a * x}; logo x = ${a * x} ÷ ${a} = ${x}.`,
    params: { a, b, x, resultado: a * x + b },
  };
}


export function regraDeTres(rng: Rng, id: string, difficulty: Difficulty = "medio"): Question {
  const a = faixa(rng, difficulty, [2, 5], [2, 8], [3, 12]);
  const p = faixa(rng, difficulty, [2, 5], [3, 10], [5, 20]);
  const c = faixa(rng, difficulty, [2, 5], [2, 8], [3, 12]);
  const b = a * p;
  const resposta = c * p;
  return {
    id,
    kind: "regra-de-tres",
    label: "Regra de três",
    statement: `Se ${a} unidades custam R$ ${b}, quanto custam ${c} unidades?`,
    answer: String(resposta),
    solution: `Se ${a} unidades custam R$ ${b}, cada unidade custa R$ ${p}. Logo, ${c} unidades custam ${c} × ${p} = R$ ${resposta}.`,
    params: { a, b, c, resposta },
  };
}

export const GERADORES: Record<string, Generator> = {
  "regra-de-tres": regraDeTres,
  "raiz-quadrada-perfeita": raizQuadradaPerfeita,
  "raiz-quadrada-aproximada": raizQuadradaAproximada,
  "quadrado-perfeito": quadradoPerfeito,
  pitagoras,
  "classificacao-triangulo": classificacaoTriangulo,
  "perimetro-triangulo": perimetroTriangulo,
  "area-triangulo": areaTriangulo,
  "angulo-triangulo": anguloTriangulo,
  "area-retangulo": areaRetangulo,
  "perimetro-retangulo": perimetroRetangulo,
  "area-paralelogramo": areaParalelogramo,
  "area-trapezio": areaTrapezio,
  circulo,
  "fracao-simplificar": fracaoSimplificar,
  porcentagem,
  "equacao-1-grau": equacaoPrimeiroGrau,
};

export const TEMA_LABELS: Record<string, string> = {
  "regra-de-tres": "Regra de três",
  "raiz-quadrada-perfeita": "Raiz quadrada exata",
  "raiz-quadrada-aproximada": "Raiz quadrada aproximada",
  "quadrado-perfeito": "Quadrado perfeito (n²)",
  pitagoras: "Triângulo retângulo (Pitágoras)",
  "classificacao-triangulo": "Classificação de triângulos",
  "perimetro-triangulo": "Perímetro de triângulo",
  "area-triangulo": "Área de triângulo",
  "angulo-triangulo": "Ângulos internos do triângulo",
  "area-retangulo": "Área de retângulo",
  "perimetro-retangulo": "Perímetro de retângulo",
  "area-paralelogramo": "Área de paralelogramo",
  "area-trapezio": "Área de trapézio",
  circulo: "Círculo (área/perímetro)",
  "fracao-simplificar": "Simplificar fração",
  porcentagem: "Porcentagem",
  "equacao-1-grau": "Equação do 1º grau",
};

export const TEMAS_MATEMATICA = Object.keys(GERADORES);

/** Gera `quantidade` questões únicas, ciclando temas embaralhados. */
export function gerarMatematica(rng: Rng, quantidade: number, difficulty: Difficulty = "medio"): Question[] {
  const ciclos = Math.max(1, Math.ceil(quantidade / TEMAS_MATEMATICA.length));
  return gerarPorTemas(rng, TEMAS_MATEMATICA.map((tema) => ({ tema, quantidade: ciclos })), difficulty, quantidade);
}

export type SelecaoTema = { tema: string; quantidade: number };

/**
 * Gera a seleção pedida (tema × quantidade) com enunciados únicos e ordem
 * embaralhada. Se as tentativas se esgotarem sem completar um tema, registra
 * um aviso em vez de repetir enunciado em silêncio.
 */
export function gerarPorTemasComAviso(
  rng: Rng,
  selecao: SelecaoTema[],
  difficulty: Difficulty = "medio",
  limite?: number,
): { questoes: Question[]; avisos: string[] } {
  const questoes: Question[] = [];
  const avisos: string[] = [];
  const enunciados = new Set<string>();

  for (const item of selecao) {
    const gerador = GERADORES[item.tema];
    if (!gerador) continue;
    let produzidas = 0;
    let tentativas = 0;
    while (produzidas < item.quantidade && tentativas < 1000) {
      tentativas += 1;
      const candidata = gerador(rng, "tmp", difficulty);
      if (!enunciados.has(candidata.statement)) {
        enunciados.add(candidata.statement);
        questoes.push(candidata);
        produzidas += 1;
      }
    }
    if (produzidas < item.quantidade) {
      avisos.push(
        `tema ${item.tema}: pedidas ${item.quantidade}, geradas ${produzidas} sem repetir enunciado`,
      );
    }
  }

  const embaralhadas = embaralhar(rng, questoes).map((q, i) => ({ ...q, id: `m${i + 1}` }));
  return { questoes: limite ? embaralhadas.slice(0, limite) : embaralhadas, avisos };
}

/** Gera exatamente a seleção pedida (tema × quantidade), com enunciados únicos e ordem embaralhada. */
export function gerarPorTemas(
  rng: Rng,
  selecao: SelecaoTema[],
  difficulty: Difficulty = "medio",
  totalLimite?: number,
): Question[] {
  return gerarPorTemasComAviso(rng, selecao, difficulty, totalLimite).questoes;
}
