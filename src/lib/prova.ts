import { gerarMatematica, type Question } from "./math";
import { criarRng } from "./rng";
import { gerarHistoria, type Story } from "./story";

export type Prova = {
  seed: string;
  math: Question[];
  story: Story | null;
};

export type ProvaOpcoes = {
  seed: string;
  quantidadeMatematica: number;
  incluirHistoria: boolean;
  protagonista: string;
};

/** Monta a prova inteira a partir de uma única seed: reprodutível e única por versão. */
export function montarProva(opcoes: ProvaOpcoes): Prova {
  const rng = criarRng(opcoes.seed || "prova");
  const math = gerarMatematica(rng, opcoes.quantidadeMatematica);
  const story = opcoes.incluirHistoria ? gerarHistoria(rng, opcoes.protagonista) : null;
  return { seed: opcoes.seed, math, story };
}

/**
 * Modo alternativo (separado do núcleo sem IA): prompt estruturado completo
 * para colar em um chat de IA externo. Nenhuma IA roda dentro deste app.
 */
export function montarPromptIA(opcoes: ProvaOpcoes): string {
  const partes = [
    "Você é um professor experiente do Ensino Fundamental II, no Brasil.",
    `Monte uma prova de MATEMÁTICA com exatamente ${opcoes.quantidadeMatematica} exercícios variados sobre: raiz quadrada (quadrado perfeito e aproximação), quadrado perfeito, Teorema de Pitágoras, perímetro de triângulo, área de retângulo, simplificação de frações e porcentagem.`,
    "Cada exercício deve ter números diferentes dos exemplos de livros (nada de cópia conhecida), enunciado curto e uma resposta possível de conferir à mão.",
  ];
  if (opcoes.incluirHistoria) {
    partes.push(
      `Inclua também uma história curta de interpretação de texto, em português, sobre ${opcoes.protagonista || "Ana"} em uma aventura (ex.: uma caverna), deixando explícitos no texto: idade da personagem, nome de um amigo/amiga, cor do vestido, lugar, objetivo da aventura, um objeto que ela leva e um animal que aparece no caminho.`,
      "Depois da história, faça 8 perguntas de compreensão cujas respostas estejam todas explícitas no texto (quem, quantos anos, quem acompanhou, qual a cor, para onde foi, por quê, o que levou, que animal apareceu).",
    );
  }
  partes.push(
    "Formato da saída:",
    "1) PROVA — apenas enunciados numerados, sem respostas nem comentários.",
    "2) Linha separadora: --- GABARITO ---",
    "3) GABARITO — resposta de cada item, com a conta curta da resolução.",
    "Não explique nada além disso. Português do Brasil, linguagem adequada à idade escolar.",
  );
  return partes.join("\n\n");
}
