import { embaralhar, inteiro, type Rng } from "./rng";

/**
 * Perfis de banca validados a partir de provas OFICIAIS extraídas
 * (ENEM 2023-2025/INEP, FUVEST 2026, Unicamp 2021-2026 — ver docs/bancas.md).
 * VUNESP ficou de fora de propósito: nenhum PDF público foi acessível
 * (portal bloqueado), então não inventamos um "estilo Vunesp".
 */
export type BancaId = "enem" | "fuvest" | "unicamp";

export type BancaProfile = {
  id: BancaId;
  rotulo: string;
  alternativas: number;
  estilo: string;
};

export const BANCAS: Record<BancaId, BancaProfile> = {
  enem: {
    id: "enem",
    rotulo: "ENEM / INEP",
    alternativas: 5,
    estilo: "texto-base + inferência, 5 alternativas (A–E)",
  },
  fuvest: {
    id: "fuvest",
    rotulo: "FUVEST",
    alternativas: 5,
    estilo: "1ª fase com 5 alternativas e textos compartilhados entre pares de questões",
  },
  unicamp: {
    id: "unicamp",
    rotulo: "Unicamp / COMVEST",
    alternativas: 4,
    estilo: "4 alternativas, comandos sobre textos contrastados e interdisciplinaridade",
  },
};

export type HistoriaItem = {
  id: string;
  tema: string;
  estimulo: string;
  comando: string;
  alternativas: string[];
  gabarito: string;
  corretaTexto: string;
  explicacao: string;
};

type ItemBase = {
  estimulo: string;
  comando: string;
  correta: string;
  distratores: string[];
  explicacao: string;
};

type Familia = { id: string; rotulo: string; itens: ItemBase[] };

/**
 * Banco autoral do piloto (padrões de item de exame, textos escritos para cá —
 * nenhum enunciado oficial é copiado). Cada item: estímulo sustentando UMA
 * alternativa; distratores do mesmo tema que contradizem, negam ou extrapolam o estímulo.
 */
export const FAMILIAS_HISTORIA: Familia[] = [
  {
    id: "pos-abolicao",
    rotulo: "Pós-abolição no Brasil",
    itens: [
      {
        estimulo:
          "Após 1888, os libertos continuaram sem acesso regular à terra e à escola, e enfrentavam leis e costumes que restringiam direitos. Ao mesmo tempo, criaram associações, irmandades e jornais para defender direitos e preservar memória.",
        comando: "De acordo com o texto, a experiência dos libertos evidencia que",
        correta: "a liberdade formal conviveu com exclusões que limitaram a cidadania plena",
        distratores: [
          "a abolição garantiu, por si só, igualdade imediata de condições para todos",
          "os libertos permaneceram sem qualquer forma de organização coletiva",
          "o acesso à terra foi universalizado logo após a abolição",
          "a participação política dos libertos ocorreu sem restrições legais ou sociais",
        ],
        explicacao:
          "O texto afirma as barreiras (terra, escola, direitos) e a organização coletiva: só a alternativa da cidadania incompleta é sustentada.",
      },
      {
        estimulo:
          "Nas décadas seguintes à abolição, trabalhadores negros disputavam moradia precária nas cidades, salários baixos e acesso desigual a escolas. Mesmo assim, fundaram irmandades, mutualidades e associações recreativas e de defesa.",
        comando: "O texto mostra que, no pós-abolição, os libertos",
        correta: "buscaram, por meio de associações, superar exclusões herdadas do escravismo",
        distratores: [
          "abandonaram qualquer vínculo comunitário após a liberdade",
          "passaram a concorrer em igualdade plena no mercado de trabalho urbano",
          "tiveram o acesso à educação pública universalizado de imediato",
          "deixaram de enfrentar discriminação nas cidades",
        ],
        explicacao:
          "Moradia precária, salários baixos e escola desigual aparecem ao lado da fundação de associações: organização coletiva como resposta às exclusões.",
      },
      {
        estimulo:
          "Sem reforma agrária após 1888, ex-escravizados e seus descendentes seguiram em trabalhos dependentes, enquanto o Estado subsidiava a imigração europeia para os cafezais.",
        comando: "A ausência de reforma agrária no pós-abolição indica que",
        correta: "a liberdade não veio acompanhada de redistribuição de terra e oportunidades",
        distratores: [
          "a terra foi dividida entre os libertos logo após 1888",
          "o trabalho livre substituiu imediatamente o trabalho escravizado no Brasil",
          "os imigrantes europeus ocuparam postos por mérito, sem incentivo estatal",
          "os libertos tiveram prioridade na compra de terras devolutas",
        ],
        explicacao:
          "O estímulo contrasta a ausência de reforma agrária com o subsídio à imigração: liberdade sem redistribuição.",
      },
    ],
  },
  {
    id: "revolucao-francesa",
    rotulo: "Revolução Francesa",
    itens: [
      {
        estimulo:
          "Em 1789, a Declaração dos Direitos do Homem e do Cidadão proclamou liberdade e igualdade de direitos. Contudo, a constituição de 1791 manteve o voto censitário, limitando a participação política aos mais ricos.",
        comando: "A contradição entre o texto da Declaração e a prática constitucional evidencia que",
        correta: "a igualdade proclamada conviveu com exclusões políticas por renda",
        distratores: [
          "a revolução aboliu imediatamente todos os privilégios sem exceções",
          "o voto passou a ser universal para homens e mulheres em 1791",
          "a Declaração foi revogada antes de produzir qualquer efeito",
          "a monarquia constitucional implantou igualdade social completa",
        ],
        explicacao:
          "Igualdade proclamada × voto censitário: a alternativa correta é a única que sustenta os dois lados do estímulo.",
      },
      {
        estimulo:
          "Na França do Antigo Regime, o clero e a nobreza pagavam poucos impostos, enquanto o terceiro estado sustentava a maior parte da carga tributária e não tinha representação proporcional.",
        comando: "O texto aponta como causa da crise revolucionária francesa",
        correta: "a desigualdade fiscal que pesava sobre o terceiro estado",
        distratores: [
          "a igualdade tributária já existente entre as ordens",
          "o excesso de impostos pagos pelo clero e pela nobreza",
          "a ausência de qualquer tributação no reino francês",
          "a recusa do terceiro estado em pagar qualquer tributo",
        ],
        explicacao: "O estímulo atribui a crise à carga desigual e à sub-representação do terceiro estado.",
      },
      {
        estimulo:
          "A queda da Bastilha, em julho de 1789, foi celebrada como símbolo do encerramento de um poder absoluto e de um sistema de privilégios, ainda que a revolução continuasse nos anos seguintes.",
        comando: "No contexto de 1789, a queda da Bastilha significa",
        correta: "um marco simbólico da ruptura com o absolutismo e os privilégios",
        distratores: [
          "o fim imediato de todas as guerras revolucionárias na Europa",
          "a restauração completa do antigo regime",
          "a eleição do primeiro presidente da república francesa",
          "a assinatura da Declaração dos Direitos do Homem e do Cidadão",
        ],
        explicacao:
          "O próprio estímulo define o significado simbólico: ruptura com absolutismo e privilégios, sem encerramento do processo.",
      },
    ],
  },
  {
    id: "segunda-guerra",
    rotulo: "Segunda Guerra Mundial",
    itens: [
      {
        estimulo:
          "Após a Primeira Guerra, o Tratado de Versalhes impôs à Alemanha perdas territoriais, reparações e limites militares. Partidos extremistas exploraram a humilhação nacional e a crise econômica, fortalecendo projetos revanchistas.",
        comando: "O texto associa a ascensão do nazismo, entre outros fatores, à",
        correta: "exploração política das punições e da crise econômica do pós-guerra",
        distratores: [
          "garantia de igualdade total imposta à Alemanha em Versalhes",
          "ausência de crise econômica no pós-guerra europeu",
          "proibição permanente de qualquer partido nacionalista alemão",
          "apoio popular à manutenção integral do Tratado de Versalhes",
        ],
        explicacao:
          "Punições de Versalhes + crise exploradas por extremistas: causa composta, como pede o comando (“entre outros fatores”).",
      },
      {
        estimulo:
          "Nos anos 1930, regimes expansionistas anexaram territórios e desafiaram a ordem internacional, enquanto potências democráticas inicialmente adotaram a política de apaziguamento.",
        comando: "A política de apaziguamento contribuiu para a escalada da guerra ao",
        correta: "permitir avanços expansionistas sem resposta imediata das democracias",
        distratores: [
          "conter todas as anexações territoriais com sanções imediatas",
          "fortalecer a Liga das Nações com intervenções militares",
          "provocar a rendição imediata dos regimes expansionistas",
          "garantir a neutralidade permanente de toda a Europa",
        ],
        explicacao:
          "Anexações sem resposta imediata = incentivo à escalada; as demais alternativas invertem o efeito descrito.",
      },
      {
        estimulo:
          "Ao fim da Segunda Guerra, a Alemanha foi dividida em zonas de ocupação e a ONU foi criada com o objetivo declarado de preservar a paz e a cooperação internacional.",
        comando: "Uma consequência direta do pós-guerra descrita no texto é",
        correta: "a divisão da Alemanha e a busca por uma organização mundial de paz",
        distratores: [
          "o fim de qualquer disputa territorial na Europa",
          "a unificação imediata da Alemanha sob um único governo",
          "a extinção das Nações Unidas antes das conferências de paz",
          "a restauração dos impérios coloniais europeus como única ordem",
        ],
        explicacao: "Divisão em zonas + criação da ONU: consequência direta literal do estímulo.",
      },
    ],
  },
  {
    id: "brasil-colonia",
    rotulo: "Brasil Colônia",
    itens: [
      {
        estimulo:
          "Na colônia açucareira, grandes propriedades produziam para exportação com trabalho escravizado africano, em um sistema dependente do mercado europeu e de mão de obra forçada e traficada.",
        comando: "O texto caracteriza a economia colonial açucareira pela",
        correta: "dependência externa combinada ao uso de mão de obra escravizada",
        distratores: [
          "abundância de trabalho livre assalariado nas fazendas",
          "produção voltada apenas ao consumo interno das aldeias",
          "igualdade de condições entre senhores e escravizados",
          "proibição do comércio com a Europa colonial",
        ],
        explicacao: "Exportação + dependência europeia + escravidão: os três elementos do estímulo estão na correta.",
      },
      {
        estimulo:
          "Escravizados fugidos formaram quilombos, comunidades de resistência que defendiam liberdade e autonomia, enfrentando expedições militares enviadas para destruí-los.",
        comando: "Os quilombos, no período colonial, expressam",
        correta: "formas coletivas de resistência à escravidão",
        distratores: [
          "aceitação integral da ordem escravista pelos africanos escravizados",
          "alianças permanentes com os senhores de engenho",
          "um projeto de retorno imediato e pacífico à África",
          "a ausência de conflitos no campo colonial brasileiro",
        ],
        explicacao:
          "Fuga coletiva + defesa de liberdade/autonomia contra expedições: resistência coletiva, não aceitação.",
      },
      {
        estimulo:
          "O pacto colonial subordinava a produção da América portuguesa aos interesses de Portugal: a metrópole controlava o comércio, os impostos e os produtos permitidos na colônia.",
        comando: "O pacto colonial significava, para o Brasil,",
        correta: "subordinação econômica aos interesses metropolitanos portugueses",
        distratores: [
          "autonomia comercial completa em relação a Portugal",
          "proibição de qualquer produção destinada à exportação",
          "igualdade política entre colônia e metrópole",
          "livre concorrência de comerciantes estrangeiros nos portos",
        ],
        explicacao: "Controle metropolitano de comércio, impostos e produtos: subordinação econômica.",
      },
    ],
  },
];

const LETRAS = ["A", "B", "C", "D", "E"];

/**
 * Gera itens inéditos por combinação: família sorteada → item do banco →
 * alternativas embaralhadas no formato da banca (ENEM/FUVEST 5, Unicamp 4).
 * A instância (ordem das alternativas + escolha do item) não existe antes da seed.
 */
export function gerarItensHistoria(rng: Rng, quantidade: number, banca: BancaId): HistoriaItem[] {
  const perfil = BANCAS[banca];
  const familias = embaralhar(rng, FAMILIAS_HISTORIA);
  const itens: HistoriaItem[] = [];
  let cursor = 0;

  while (itens.length < quantidade) {
    if (cursor >= familias.length) {
      familias.splice(0, familias.length, ...embaralhar(rng, FAMILIAS_HISTORIA));
      cursor = 0;
    }
    const familia = familias[cursor];
    cursor += 1;
    const base = familia.itens[inteiro(rng, 0, familia.itens.length - 1)];
    const distratores = embaralhar(rng, base.distratores).slice(0, perfil.alternativas - 1);
    const alternativas = embaralhar(rng, [base.correta, ...distratores]);
    const idxCorreta = alternativas.indexOf(base.correta);
    itens.push({
      id: `h${itens.length + 1}`,
      tema: familia.rotulo,
      estimulo: base.estimulo,
      comando: base.comando,
      alternativas,
      gabarito: LETRAS[idxCorreta],
      corretaTexto: base.correta,
      explicacao: base.explicacao,
    });
  }
  return itens;
}
