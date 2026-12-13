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

/** Configuração do professor: campo preenchido = fato travado; vazio = sorteio. */
export type StoryConfig = {
  protagonista?: string;
  idade?: number;
  amigoNome?: string;
  corVestido?: string;
  lugar?: string;
  tema?: TemaId | "";
  motivo?: string;
  objeto?: string;
  animal?: string;
  tempo?: string;
};

export type TemaId = "caverna" | "floresta" | "praia" | "espaco" | "cidade" | "montanha";

export const TEMAS_HISTORIA: Record<TemaId, { label: string; lugares: string[] }> = {
  caverna: { label: "Caverna / aventura subterrânea", lugares: ["uma caverna", "uma caverna de paredes brilhantes", "uma gruta de entrada estreita"] },
  floresta: { label: "Floresta", lugares: ["uma floresta densa", "uma trilha na mata", "uma clareira na floresta"] },
  praia: { label: "Praia / ilha", lugares: ["uma praia escondida", "uma ilha pequena", "uma enseada tranquila"] },
  espaco: { label: "Espaço", lugares: ["uma estação espacial", "um planeta desconhecido", "uma nave pequena"] },
  cidade: { label: "Cidade", lugares: ["uma rua antiga da cidade", "um mercado movimentado", "uma feira de bairro"] },
  montanha: { label: "Montanha", lugares: ["uma montanha alta", "um vale entre montanhas", "um mirante de pedra"] },
};

type Amigo = { nome: string; tratamento: "amigo" | "amiga" };

export const AMIGOS: Amigo[] = [
  { nome: "Bia", tratamento: "amiga" },
  { nome: "Sofia", tratamento: "amiga" },
  { nome: "Marina", tratamento: "amiga" },
  { nome: "Clara", tratamento: "amiga" },
  { nome: "Luiza", tratamento: "amiga" },
  { nome: "Maya", tratamento: "amiga" },
  { nome: "Léo", tratamento: "amigo" },
  { nome: "Pedro", tratamento: "amigo" },
  { nome: "Tomás", tratamento: "amigo" },
  { nome: "Theo", tratamento: "amigo" },
  { nome: "Enzo", tratamento: "amigo" },
  { nome: "Rafael", tratamento: "amigo" },
];

export const CORES_VESTIDO = ["vermelho", "azul", "verde", "amarelo", "roxo", "floral", "laranja", "rosa", "turquesa"] as const;
export const MOTIVOS = [
  "procurar uma pedra brilhante",
  "encontrar um mapa antigo",
  "conhecer uma cachoeira escondida",
  "resgatar um gatinho perdido",
  "encontrar a nascente escondida",
  "procurar um ovo brilhante",
] as const;
export const OBJETOS = [
  "uma lanterna",
  "um caderno de capa dura",
  "uma mochila",
  "uma chave pequena",
  "um binóculo",
  "um mapa desenhado à mão",
] as const;
export const ANIMAIS = ["um passarinho", "um coelhinho", "um esquilo", "um filhote de cachorro", "uma borboleta azul"] as const;
export const TEMPOS = [
  "numa manhã ensolarada",
  "numa tarde chuvosa",
  "ao entardecer",
  "num fim de semana",
  "logo ao amanhecer",
  "numa tarde de sábado",
] as const;

export function todosLugares(): string[] {
  return Object.values(TEMAS_HISTORIA).flatMap((t) => t.lugares);
}

/**
 * História montada por slots: cada frase consome um fato, e cada pergunta
 * nasce de um fato — por isso toda resposta está, literalmente, no texto.
 * Aceita nome (atalho) ou StoryConfig com fatos travados pelo professor.
 */
export function gerarHistoria(rng: Rng, configOuNome: string | StoryConfig = "Ana"): Story {
  const config: StoryConfig = typeof configOuNome === "string" ? { protagonista: configOuNome } : configOuNome;

  const protagonista = config.protagonista?.trim() || "Ana";
  const idade =
    typeof config.idade === "number" && config.idade >= 5 && config.idade <= 15
      ? Math.floor(config.idade)
      : inteiro(rng, 7, 12);

  let amigo: Amigo;
  if (config.amigoNome?.trim()) {
    const nome = config.amigoNome.trim();
    amigo =
      AMIGOS.find((a) => a.nome.toLowerCase() === nome.toLowerCase()) ??
      ({ nome, tratamento: nome.toLowerCase().endsWith("a") ? "amiga" : "amigo" } as Amigo);
  } else {
    amigo = escolher(rng, AMIGOS);
    let tentativas = 0;
    while (amigo.nome.toLowerCase() === protagonista.toLowerCase() && tentativas < 10) {
      amigo = escolher(rng, AMIGOS);
      tentativas += 1;
    }
  }

  const corVestido = config.corVestido?.trim() || escolher(rng, CORES_VESTIDO);
  const lugaresDoTema =
    config.tema && config.tema in TEMAS_HISTORIA ? TEMAS_HISTORIA[config.tema].lugares : todosLugares();
  const lugar = config.lugar?.trim() || escolher(rng, lugaresDoTema);
  const motivo = config.motivo?.trim() || escolher(rng, MOTIVOS);
  const objeto = config.objeto?.trim() || escolher(rng, OBJETOS);
  const animal = config.animal?.trim() || escolher(rng, ANIMAIS);
  const tempo = config.tempo?.trim() || escolher(rng, TEMPOS);
  const companhia = amigo.tratamento === "amiga" ? `sua amiga ${amigo.nome}` : `seu amigo ${amigo.nome}`;

  const aberturas = [
    `${protagonista} adorava histórias de aventura e passava as tardes desenhando mapas no seu caderno.`,
    `${protagonista} vivia inventando expedições no quintal e anotando cada descoberta num caderno gasto.`,
    `${protagonista} colecionava pedras curiosas, desenhos de mapas e histórias que a avó contava.`,
  ];
  const p1 = `${protagonista} tinha ${idade} anos e morava numa cidade pequena, perto das montanhas. ${escolher(rng, aberturas)}`;
  const p2 = `${capitalize(tempo)}, ${protagonista} amarrou os cadarços, vestiu um vestido ${corVestido} e pegou ${objeto} antes de sair. Como ninguém devia andar sozinho, chamou ${companhia} para ir junto.`;
  const p3 = `Os dois caminharam até ${lugar} para ${motivo}. No caminho, ${animal} apareceu entre as pedras e ficou olhando para eles, curioso, até sumir entre as árvores. Quando finalmente chegaram, ${protagonista} respirou fundo e disse: "É hoje que a gente descobre o que tem aqui dentro."`;
  const fechos = [
    `E foi assim, com o vestido ${corVestido}, ${objeto} na mão e ${companhia} ao lado, que ${protagonista} começou a maior aventura da sua vida.`,
    `Naquele dia, com ${objeto} na mão e ${companhia} ao lado, ${protagonista} deu o primeiro passo da aventura que contaria para sempre.`,
  ];
  const p4 = escolher(rng, fechos);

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
