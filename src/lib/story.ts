import { escolher, inteiro, type Rng } from "./rng";

export type StoryQuestion = {
  question: string;
  answer: string;
};

export type Story = {
  title: string;
  paragraphs: string[];
  questions: StoryQuestion[];
  facts: Record<string, string>;
};

type Amigo = { nome: string; tratamento: "amigo" | "amiga" };

const AMIGOS: Amigo[] = [
  { nome: "Bia", tratamento: "amiga" },
  { nome: "Sofia", tratamento: "amiga" },
  { nome: "Marina", tratamento: "amiga" },
  { nome: "Léo", tratamento: "amigo" },
  { nome: "Pedro", tratamento: "amigo" },
  { nome: "Tomás", tratamento: "amigo" },
];

const CORES_VESTIDO = ["vermelho", "azul", "verde", "amarelo", "roxo", "floral"] as const;
const LUGARES = [
  "uma caverna",
  "uma floresta",
  "uma ilha",
  "um farol abandonado",
  "um castelo antigo",
] as const;
const MOTIVOS = [
  "procurar uma pedra brilhante",
  "encontrar um mapa antigo",
  "conhecer uma cachoeira escondida",
  "resgatar um gatinho perdido",
] as const;
const OBJETOS = ["uma lanterna", "um caderno de capa dura", "uma mochila", "uma chave pequena"] as const;
const ANIMAIS = ["um passarinho", "um coelhinho", "um esquilo"] as const;
const TEMPOS = [
  "numa manhã ensolarada",
  "numa tarde chuvosa",
  "ao entardecer",
  "num fim de semana",
] as const;

/**
 * História montada por slots: cada frase consome um fato, e cada pergunta
 * nasce de um fato — por isso toda resposta está, literalmente, no texto.
 */
export function gerarHistoria(rng: Rng, protagonistaInformado: string): Story {
  const protagonista = protagonistaInformado.trim() || "Ana";
  const idade = inteiro(rng, 7, 12);

  let amigo = escolher(rng, AMIGOS);
  let tentativas = 0;
  while (amigo.nome.toLowerCase() === protagonista.toLowerCase() && tentativas < 10) {
    amigo = escolher(rng, AMIGOS);
    tentativas += 1;
  }

  const corVestido = escolher(rng, CORES_VESTIDO);
  const lugar = escolher(rng, LUGARES);
  const motivo = escolher(rng, MOTIVOS);
  const objeto = escolher(rng, OBJETOS);
  const animal = escolher(rng, ANIMAIS);
  const tempo = escolher(rng, TEMPOS);
  const companhia = amigo.tratamento === "amiga" ? `sua amiga ${amigo.nome}` : `seu amigo ${amigo.nome}`;

  const p1 = `${protagonista} tinha ${idade} anos e morava numa cidade pequena, perto das montanhas. ${capitalize(protagonista)} adorava histórias de aventura e passava as tardes desenhando mapas no seu caderno.`;
  const p2 = `${capitalize(tempo)}, ${protagonista} amarrou os cadarços, vestiu um vestido ${corVestido} e pegou ${objeto} antes de sair. Como ninguém devia andar sozinho, chamou ${companhia} para ir junto.`;
  const p3 = `Os dois caminharam até ${lugar} para ${motivo}. No caminho, ${animal} apareceu entre as pedras e ficou olhando para eles, curioso, até sumir entre as árvores. Quando finalmente chegaram, ${protagonista} respirou fundo e disse: "É hoje que a gente descobre o que tem aqui dentro."`;
  const p4 = `E foi assim, com o vestido ${corVestido}, ${objeto} na mão e ${companhia} ao lado, que ${protagonista} começou a maior aventura da sua vida.`;

  const facts: Record<string, string> = {
    protagonista,
    idade: `${idade} anos`,
    amigo: amigo.nome,
    corVestido,
    lugar,
    motivo,
    objeto,
    animal,
  };

  const questions: StoryQuestion[] = [
    { question: "Quem é a personagem principal da história?", answer: protagonista },
    { question: "Quantos anos ela tem?", answer: `${idade} anos` },
    { question: `Quem acompanhou ${protagonista} na aventura?`, answer: amigo.nome },
    { question: "Qual era a cor do vestido dela?", answer: corVestido },
    { question: "Para onde ela foi?", answer: lugar },
    { question: "Qual era o objetivo da aventura?", answer: motivo },
    { question: "O que ela levou na mão?", answer: objeto },
    { question: "Que animal apareceu no caminho?", answer: animal },
  ];

  return {
    title: `A aventura de ${protagonista}`,
    paragraphs: [p1, p2, p3, p4],
    questions,
    facts,
  };
}

function capitalize(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
