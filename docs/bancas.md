# Bancas — padrões estruturais de itens (extração local de PDFs oficiais)

Método: `pypdf 7.3.1` (verificado com `py -3 -c "import pypdf; print(pypdf.__version__)"`), PDFs públicos oficiais sem login/captcha/paywall, salvos em `C:\Users\muril\AppData\Local\Temp\opencode\bancas-pdfs\pdf\` e extrações em `...\txt\`. Análise apenas de estrutura (contagens, faixas de questões, páginas, marcadores de seção/estímulo). Nenhuma questão oficial é reproduzida neste relatório. Limitações: camada de texto não captura bem imagens/mapas/gráficos; FUVEST tem artefatos de encoding (¬); no ENEM 2025 os cabeçalhos "QUESTÃO n" não vieram na camada de texto (estrutura inferida pelas páginas/instruções e pelos anos adjacentes).

## Fontes baixadas e extraídas

| Banca | Arquivo | Páginas | Itens (marcadores) |
|---|---|---|---|
| ENEM/INEP 2023 D1 CD1 | `enem2023_D1_CD1.pdf` (download.inep.gov.br) | 32 | 90 questões distintas (1–90), 95 ocorrências do marcador |
| ENEM/INEP 2024 D1 CD1 | `enem2024_D1_CD1.pdf` | 32 | 90 distintas (1–90) |
| ENEM/INEP 2025 D1 CD1 | `enem2025_D1_CD1.pdf` | 32 | marcadores "QUESTÃO" ausentes na camada; capa/instruções e faixas "Questões de…" presentes |
| FUVEST 2026 1ª fase V1 | `fuvest2026_fase1_V1.pdf` (fuvest.br) | 38 | 452 marcadores (A)–(E) ≈ 90×5; 7 pares de "texto para as questões X e Y" |
| FUVEST 2026 2ª fase dia 1 | `fuvest2026_fase2_dia1.pdf` | 16 | discursivas + redação (2 propostas; 6 textos motivadores) |
| FUVEST 2026 2ª fase dia 2 | `fuvest2026_fase2_dia2.pdf` | 43 | 36 questões no caderno (códigos B/F/G/H/M/Q 01–06) |
| Unicamp 2021 1ª fase | `unicamp2021_F1_QZ.pdf` (comvest.unicamp.br) | 21 | 72 questões (1–72) |
| Unicamp 2025 1ª fase | `unicamp2025_F1_QZ.pdf` | 23 | 72 questões (1–72) |
| Unicamp 2024 2ª fase CH | `unicamp2024_F2_CH.pdf` | 23 | 20 discursivas; História 9–14 |
| Unicamp 2025 2ª fase CH | `unicamp2025_F2_CH.pdf` | 23 | 20 discursivas; História 9–14 |
| Unicamp 2026 2ª fase CH | `unicamp2026_F2_CH.pdf` | 21 | 18 discursivas; História 9–13 |

Falhas pontuais declaradas:
- **VUNESP: nenhum PDF extraído.** `www.vunesp.com.br` retornou HTTP 403 em três clientes (urllib, fetcher oficial, curl/Akamai). O portal oficial `vestibular.unesp.br` responde, mas só linka para a raiz bloqueada da VUNESP; conteúdo de candidato fica sob login/recaptcha — não acessado, conforme a regra.
- **Unicamp 2021 2ª fase CH** (`unicamp2021_F2_CH.pdf`, baixado): extração falhou (`cryptography>=3.1 is required for AES`), por isso não entra nas análises; 2024–2026 cobrem o padrão.

## Guia — ENEM/INEP (DIA 1)

- Caderno único D1 com **90 questões**: 1–45 Linguagens, Códigos e suas Tecnologias (com bloco de língua estrangeira 01–05 em duas opções, inglês e espanhol — o candidato responde a sua opção) e 46–90 Ciências Humanas e suas Tecnologias; proposta de redação intercalada antes do bloco de CH (início da CH na p.20 em 2023/2024, p.22 em 2025).
- Área de Ciências Humanas reúne, intercalados, itens de História, Geografia, Filosofia e Sociologia — não há subseção por disciplina.
- **5 alternativas (A–E)**, uma correta; padrão visível na extração (linhas A–E por questão).
- Estímulo é a norma: contagens altas de marcadores de texto/imagem/gráfico/mapa e de crédito de fonte ("Disponível em" aparece 24–55 vezes por caderno D1). Itens dependem do estímulo; comando pede inferência/comparação, não só memorização.
- Versões por cor (CD1–CD4) são o mesmo exame com ordem de questões/alternativas embaralhada nas cores — o piloto abaixo usa só a numeração do bloco CH.

Para imitar: stem ancorado em texto/fonte curta com crédito, 5 alternativas paralelas em extensão, distratores plausíveis (exagero, inversão causal, extrapolação), uma única defensável.

## Guia — FUVEST

- **1ª fase:** prova de Conhecimentos Gerais integrada (sem seções por disciplina), **90 itens de 5 alternativas (A)–(E)** (452 marcadores (A)–(E) na extração), 38 páginas. Há **textos compartilhados por pares de questões** (7 pares "Texto para as questões X e Y" na V1 de 2026) e densidade alta de figuras/mapas/gráficos/imagens (figura+Figura 25, gráfico 15, imagem+Imagem 16 ocorrências).
- Acervo oficial publica **4 versões (V1–V4)** da 1ª fase.
- **2ª fase, dia 1 (16 p.):** questões discursivas de linguagem + **redação com 2 propostas e coletânea de 6 textos motivadores**.
- **2ª fase, dia 2 (43 p.):** caderno com **36 questões discursivas — 6 por disciplina, codificadas B01–B06, F01–F06, G01–G06, H01–H06, M01–M06, Q01–Q06** (Biologia, Física, Geografia, História, Matemática, Química). O candidato responde apenas o subconjunto da sua carreira (combinações derivadas das instruções de capa: 2 disciplinas×6, 3×4 ou 4×3 = 12 respostas).
- História aparece: integrada na 1ª fase e como disciplina própria (H) no dia 2 da 2ª fase, com estímulos textuais e visuais e comandos de resposta aberta.

Para imitar: na 1ª fase, texto compartilhado com 2 comandos encadeados; na 2ª, questão discursiva com estímulo(s) e comando em escopo fechado ("a partir do texto… responda: a)… b)…").

## Guia — Unicamp/COMVEST

- **1ª fase:** **72 questões objetivas numeradas 1–72** (4 alternativas, a–d), conhecimentos gerais integrados, cadernos identificados por pares de letras nos nomes de arquivo (ex.: Q/Z). Extração 2021 (21 p.) e 2025 (23 p.): há textos compartilhados ("Texto comum às questões X e Y", Texto 1/Texto 2) e estímulo visual frequente (figura/Figura 34 ocorrências em 2025).
- **2ª fase — caderno específico de Ciências Humanas/Artes:** discursivo, com página de rascunho por questão. Estrutura de capa verificada:
  - 2024 e 2025 (23 p.): 20 questões — Interdisciplinar de CH (1–2), Matemática (3–6), Sociologia (7), Filosofia (8), **História (9–14)**, Geografia (15–20).
  - 2026 (21 p.): 18 questões — História passa a **9–13** e Geografia a 14–18 (redução de 1 item em cada; demais idênticos).
- Comandos discursivos ancorados em múltiplos textos/imagens (Texto 1, Texto 2, Texto 3) e, em parte dos itens, respostas em subitens.

Para imitar: questão aberta com 2–3 estímulos curtos contrastados e pergunta de síntese; atenção à variação recente do total de itens de História (6 em 2024/2025 → 5 em 2026).

## Guia — VUNESP (NÃO VALIDADO por extração)

Sem nenhum PDF oficial extraído (403 persistente, ver falhas acima). Não afirmo contagens nem formato. Observação estrutural de desenho: a VUNESP aplica exames heterogêneos (vestibulares e concursos públicos de perfis distintos), então provavelmente **não há um único "estilo VUNESP"** — cada edital define formato. Checklist para validar quando o acesso público estiver disponível: nº de itens e alternativas por prova, presença de redação/discursivas, textos compartilhados, versões de caderno e padrão de gabarito. Até lá, tratar qualquer guia VUNESP como hipótese não verificada.

## Piloto original — ENEM História (item inédito, não reproduz um item oficial)

Enquadramento estrutural (conforme o guia ENEM acima): bloco de Ciências Humanas (46–90), estímulo textual curto, comando de inferência, 5 alternativas paralelas, um gabarito.

**Questão 67 (piloto)**

Texto: Recém-libertos após a abolição, trabalhadores negros seguiram enfrentando dificuldades para acessar terra, escola e trabalho remunerado regular. Leis e práticas do período pós-abolição mantiveram barreiras à participação plena desses trabalhadores na vida econômica e política, embora eles seguissem se organizando em associações, irmandades e movimentos por direitos.

De acordo com o texto, a experiência dos libertos evidencia que

A) a abolição garantiu, por si só, igualdade imediata de condições.
B) a liberdade formal conviveu com exclusões que limitaram a cidadania plena.
C) os libertos permaneceram sem qualquer forma de organização coletiva.
D) o acesso à terra foi universalizado logo após a abolição.
E) a participação política dos libertos ocorreu sem restrições legais ou sociais.

Gabarito: **B**.

Justificativa estrutural: B é a única alternativa diretamente sustentada pelo estímulo (liberdade formal × barreiras persistentes). A e E contradizem o texto (igualdade imediata/sem restrições); C é negada pela menção às organizações; D extrapola (universalização não afirmada). Dificuldade-alvo: média (inferência local com distratores de contradição e exagero, padrão do bloco CH).

Nota de autoria: estímulo redigido para este piloto, sem transcrição de fonte real nem de questão oficial. Para uso real, substituir por fonte primária/secundária com crédito completo, no padrão de fonte visível nos cadernos ENEM.

---

## Aprofundamento ENEM 2018/2019 (segunda rodada de pesquisa, 13/12/2026)

Mapeamento item a item do Dia 1 de 2019 (46–90 em Ciências Humanas) e amostra de 2018, a partir dos PDFs oficiais do INEP:

- **Anatomia recorrente:** texto-base adaptado com crédito (“Disponível em…”, “(adaptado)”) ou fonte primária/notícia como documento; **comando-frase de uma oração** logo antes das alternativas (lacuna completada pelas alternativas, pergunta indireta curta ou enunciado conceitual); alternativas A–E em **sintagmas nominais paralelos**, mesma moldura e extensão semelhante.
- **Comandos observados:** exemplificação histórica, reação/causa, evidência de processo, caracterização, fundamento em fonte legal, finalidade, possibilitação/consequência, crítica e combinação dupla (“duas características… são:”, “respectivamente” com TEXTO I/II).
- **Distratores:** mesmo campo conceitual e mesma moldura sintática da correta; vizinhos temporais/de ator; em itens duplos, combinações que acertam um elemento e erram o outro (força a leitura dos dois textos). Sem pistas formais (nada de “todas estão corretas” nem extensão díspar).
- **Temas 2019:** espaço atlântico/tráfico, cercamentos na Inglaterra, Independência e gênero, mercantilismo × liberalismo, Constituição de 1824 e voto censitário, quilombos e território, Revolta da Vacina, candangos/Brasília, trabalho análogo à escravidão hoje.

**Implicação para o gerador:** nosso piloto em `src/lib/bancas.ts` já segue a anatomia (estímulo → comando → alternativas paralelas do mesmo tema), mas os tipos implementados são identificação de conceito e consequência. O **Modelo C (cronologia/resposta dupla “respectivamente”, com distratores por recombinação de pares)** ficou mapeado e é a próxima expansão natural do banco — não foi implementado nesta rodada.

**Divergências por edição (não são erro):** FUVEST 2026 tinha 90 itens na 1ª fase; o Guia FUVEST **2027** indica **80** — parâmetro deve ser versionado por edição. Unicamp: 1ª fase 72×4 confirmada em 2027; 2ª fase CH foi a 18 questões (de 20) a partir do ingresso 2026.

**VUNESP/Famema:** a Fundação Vunesp seguiu bloqueada (403). O desenho verificado é o da **Famema 2027** (cliente Vunesp: fase única, Prova II com 40 objetivas ×5 incluindo **História 5**, 8 discursivas de área-meio, redação) — exemplo de desenho classificatório, **não** proxy do vestibular Unesp (seriado, não verificado).
