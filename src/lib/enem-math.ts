import { BANCAS, type BancaId } from "./bancas";
import { embaralhar, inteiro, type Rng } from "./rng";

export type EnemMathItem = {
  id: string;
  tema: string;
  contexto: string;
  enunciado: string;
  alternativas: string[];
  gabarito: string;
  corretaTexto: string;
  explicacao: string;
};

type Base = {
  tema: string;
  contexto: string;
  enunciado: string;
  valorCorreto: number;
  unidade: "BRL" | "km" | "kg" | "g";
  candidatos: number[];
  explicacao: string;
};

function brl(centavos: number): string {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatar(valor: number, unidade: Base["unidade"]): string {
  if (unidade === "BRL") return brl(valor);
  return `${valor} ${unidade}`;
}

function distintos(correta: number, candidatos: number[], quantidade: number): number[] {
  const vistos = new Set<number>([correta]);
  const saida: number[] = [];
  for (const c of candidatos) {
    const v = Math.round(c);
    if (v > 0 && !vistos.has(v)) {
      vistos.add(v);
      saida.push(v);
      if (saida.length >= quantidade) return saida;
    }
  }
  let ajuste = 1;
  while (saida.length < quantidade) {
    const v = Math.max(1, Math.round(correta * (1 + ajuste * 0.07)));
    if (!vistos.has(v)) {
      vistos.add(v);
      saida.push(v);
    }
    ajuste += 1;
  }
  return saida;
}

function parcelamento(rng: Rng): Base {
  const mensal = [2990, 3990, 4990, 5990, 7990][inteiro(rng, 0, 4)];
  const parcelas = [3, 4, 5, 6, 10][inteiro(rng, 0, 4)];
  const total = mensal * parcelas;
  return {
    tema: "Parcelamento e divisão",
    contexto: `Um eletrodoméstico custa ${brl(total)} à vista e pode ser pago em ${parcelas} parcelas mensais iguais, sem juros.`,
    enunciado: " Qual é o valor de cada parcela?",
    valorCorreto: mensal,
    unidade: "BRL",
    candidatos: [total, mensal + 1000, Math.round(total / (parcelas + 1)), mensal - 500, mensal * 2],
    explicacao: `Dividindo o total pelo número de parcelas: ${brl(total)} ÷ ${parcelas} = ${brl(mensal)}.`,
  };
}

function velocidade(rng: Rng): Base {
  const vel = [60, 80, 90, 100][inteiro(rng, 0, 3)];
  const tempo = inteiro(rng, 2, 5);
  const distancia = vel * tempo;
  return {
    tema: "Velocidade média e distância",
    contexto: `Um motorista mantém velocidade média de ${vel} km/h durante uma viagem de ${tempo} horas, sem paradas longas.`,
    enunciado: " Que distância ele percorre nesse período?",
    valorCorreto: distancia,
    unidade: "km",
    candidatos: [vel + tempo, vel * (tempo + 1), (vel - 20) * tempo, vel * tempo - 40],
    explicacao: `Distância = velocidade × tempo = ${vel} × ${tempo} = ${distancia} km.`,
  };
}

function consumoAgua(rng: Rng): Base {
  const consumo = inteiro(rng, 8, 20);
  const tarifa = [450, 520, 610][inteiro(rng, 0, 2)];
  const total = consumo * tarifa;
  return {
    tema: "Consumo e tarifa",
    contexto: `Uma casa consumiu ${consumo} m³ de água em um mês. A tarifa é de ${brl(tarifa)} por metro cúbico, sem taxa fixa neste cálculo.`,
    enunciado: " Quanto custa apenas o consumo de água desse mês?",
    valorCorreto: total,
    unidade: "BRL",
    candidatos: [(consumo + 2) * tarifa, consumo * (tarifa + 100), total + 2000, (consumo - 2) * tarifa],
    explicacao: `Custo = consumo × tarifa = ${consumo} × ${brl(tarifa)} = ${brl(total)}.`,
  };
}

function racao(rng: Rng): Base {
  const animais = [12, 18, 24, 30][inteiro(rng, 0, 3)];
  const porDia = inteiro(rng, 100, 150);
  const dias = [7, 10, 15][inteiro(rng, 0, 2)];
  const total = animais * porDia * dias;
  return {
    tema: "Proporção e consumo diário",
    contexto: `Um criador tem ${animais} galinhas. Cada ave consome ${porDia} g de ração por dia.`,
    enunciado: `Quantos gramas de ração serão necessários para alimentar as aves por ${dias} dias?`,
    valorCorreto: total,
    unidade: "g",
    // Distratores: esquecer os dias; esquecer as aves; tratar gramas como kg.
    candidatos: [
      animais * porDia,
      porDia * dias,
      Math.round(total / 1000),
      animais * porDia * (dias - 2),
    ],
    explicacao: `Total = animais × consumo por dia × dias = ${animais} × ${porDia} × ${dias} = ${total} g.`,
  };
}

const MODELOS: Array<(rng: Rng) => Base> = [parcelamento, velocidade, consumoAgua, racao];

const LETRAS = ["A", "B", "C", "D", "E"];

/**
 * Itens de Matemática contextualizada no padrão ENEM (situação-problema +
 * alternativas numéricas com distratores do erro típico), gerados por slots
 * com a seed da prova — nenhum item existe antes de ser gerado.
 */
export function gerarItensEnemMatematica(rng: Rng, quantidade: number, banca: BancaId): EnemMathItem[] {
  const perfil = BANCAS[banca];
  const modelos = embaralhar(rng, MODELOS);
  const itens: EnemMathItem[] = [];
  let cursor = 0;

  while (itens.length < quantidade) {
    if (cursor >= modelos.length) {
      modelos.splice(0, modelos.length, ...embaralhar(rng, MODELOS));
      cursor = 0;
    }
    const base = modelos[cursor](rng);
    cursor += 1;
    const distratores = distintos(base.valorCorreto, base.candidatos, perfil.alternativas - 1);
    const valores = embaralhar(rng, [base.valorCorreto, ...distratores]);
    const idx = valores.indexOf(base.valorCorreto);
    itens.push({
      id: `em${itens.length + 1}`,
      tema: base.tema,
      contexto: base.contexto,
      enunciado: base.enunciado.trim(),
      alternativas: valores.map((v) => formatar(v, base.unidade)),
      gabarito: LETRAS[idx],
      corretaTexto: formatar(base.valorCorreto, base.unidade),
      explicacao: base.explicacao,
    });
  }
  return itens;
}
