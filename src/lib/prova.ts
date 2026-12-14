import { BANCAS, gerarItensHistoria, type BancaId, type HistoriaItem } from "./bancas";
import { gerarItensEnemMatematica, type EnemMathItem } from "./enem-math";
import { gerarPorTemasComAviso, TEMA_LABELS, type Difficulty, type Question, type SelecaoTema } from "./math";
import { criarRng } from "./rng";
import { gerarHistoria, TEMAS_HISTORIA, type Story, type StoryConfig } from "./story";

export type Prova = {
  seed: string;
  math: Question[];
  avisos: string[];
  story: Story | null;
  itensHistoria: HistoriaItem[];
  itensMatematica: EnemMathItem[];
  banca: BancaId;
  difficulty: Difficulty;
};

export type ProvaOpcoes = {
  seed: string;
  selecao: SelecaoTema[];
  dificuldade: Difficulty;
  incluirHistoria: boolean;
  historia: StoryConfig;
  banca?: BancaId;
  quantidadeHistoriaItens?: number;
  quantidadeMatematicaEnem?: number;
};

/** Monta a prova inteira a partir de uma única seed: reprodutível e única por versão. */
export function montarProva(opcoes: ProvaOpcoes): Prova {
  const rng = criarRng(opcoes.seed || "prova");
  const { questoes: math, avisos } = gerarPorTemasComAviso(rng, opcoes.selecao, opcoes.dificuldade);
  const story = opcoes.incluirHistoria ? gerarHistoria(rng, opcoes.historia) : null;
  const banca = opcoes.banca ?? "enem";
  const itensHistoria = gerarItensHistoria(rng, opcoes.quantidadeHistoriaItens ?? 0, banca);
  const itensMatematica = gerarItensEnemMatematica(rng, opcoes.quantidadeMatematicaEnem ?? 0, banca);
  return { seed: opcoes.seed, math, avisos: avisos ?? [], story, itensHistoria, itensMatematica, banca, difficulty: opcoes.dificuldade };
}

export type PromptExtra = {
  objetivo?: string;
  formato?: string;
  turma?: string;
  tempo?: string;
  observacoes?: string;
};

/**
 * Modo alternativo (separado do núcleo sem IA): prompt estruturado completo
 * para colar em um chat de IA externo. Nenhuma IA roda dentro deste app.
 * Estrutura: Papel · Contexto · Objetivo (por quê) · Tarefa (tema/conteúdo) ·
 * Regras · Como deve voltar (formato de saída).
 */
export function montarPromptIA(opcoes: ProvaOpcoes, extra: PromptExtra = {}): string {
  const temas = opcoes.selecao
    .filter((s) => s.quantidade > 0)
    .map((s) => `${TEMA_LABELS[s.tema] ?? s.tema} ×${s.quantidade}`)
    .join(", ");

  const partes = [
    "PAPEL: Você é um professor experiente do Ensino Fundamental II, no Brasil, preparando material escolar confiável.",
    `CONTEXTO: Turma/ano: ${extra.turma?.trim() || "(não informado)"}. Dificuldade: ${opcoes.dificuldade}. Tempo de prova: ${extra.tempo?.trim() || "(não informado)"}. Perfil de banca: ${BANCAS[opcoes.banca ?? "enem"].rotulo} (${BANCAS[opcoes.banca ?? "enem"].estilo}).`,
    `OBJETIVO (por que esta prova): ${extra.objetivo?.trim() || "Prova mensal inédita para evitar cópia: cada aluno recebe uma versão com números e nomes diferentes."}`,
    `TAREFA: Monte uma prova de MATEMÁTICA com exatamente estes exercícios: ${temas || "(temas a seu critério, variados)"}. Cada exercício com números diferentes dos de livro (nada de cópia conhecida), enunciado curto e resposta conferível à mão. Se o tema envolver figura (triângulo, retângulo, círculo), descreva a figura de forma que eu possa desenhá-la igual à resposta.`,
  ];

  if (opcoes.incluirHistoria) {
    const h = opcoes.historia;
    const fixos: string[] = [];
    if (h.protagonista?.trim()) fixos.push(`protagonista chamada(o) ${h.protagonista.trim()}`);
    if (h.tema && h.tema in TEMAS_HISTORIA) fixos.push(`aventura em: ${TEMAS_HISTORIA[h.tema].label}`);
    if (h.lugar?.trim()) fixos.push(`lugar: ${h.lugar.trim()}`);
    if (h.corVestido?.trim()) fixos.push(`cor do vestido: ${h.corVestido.trim()}`);
    if (h.amigoNome?.trim()) fixos.push(`acompanhante: ${h.amigoNome.trim()}`);
    if (h.objeto?.trim()) fixos.push(`objeto levado: ${h.objeto.trim()}`);
    if (h.animal?.trim()) fixos.push(`animal no caminho: ${h.animal.trim()}`);
    partes.push(
      `Inclua também uma história curta de interpretação de texto, em português${fixos.length ? `, com estes elementos fixos: ${fixos.join("; ")}` : ""}, deixando explícitos no texto: idade da personagem, nome de um amigo/amiga, cor do vestido, lugar, objetivo da aventura, um objeto que ela leva e um animal que aparece no caminho. Depois da história, faça 8 perguntas de compreensão cujas respostas estejam todas explícitas no texto (quem, quantos anos, quem acompanhou, qual a cor, para onde foi, por quê, o que levou, que animal apareceu).`,
    );
  }

  if ((opcoes.quantidadeMatematicaEnem ?? 0) > 0) {
    partes.push(
      `Inclua também ${opcoes.quantidadeMatematicaEnem} questões de MATEMÁTICA contextualizadas no perfil ${BANCAS[opcoes.banca ?? "enem"].rotulo}: situação-problema com contexto real, comando direto e alternativas numéricas com distratores do erro típico (operação invertida, parcela errada, unidade trocada).`,
    );
  }
  partes.push(
    `REGRAS: ${extra.observacoes?.trim() || "Português do Brasil, linguagem adequada à idade. Não repetir questões conhecidas de livros ou sites. Não explique nada além do pedido."}`,
    `COMO DEVE VOLTAR (formato de saída): ${extra.formato?.trim() || "1) PROVA — apenas enunciados numerados, sem respostas. 2) Linha separadora: --- GABARITO --- 3) GABARITO — resposta de cada item, com a conta curta da resolução."}`,
  );

  return partes.join("\n\n");
}
