# Gerador de Prova

Gerador de provas mensais **sem IA generativa**: regras matemáticas parametrizadas + sorteio com semente (seed) reprodutível. Mesma seed = mesma prova; seed diferente (versão A/B/C) = questões diferentes — a resposta do vizinho não serve.

Repo avulso (fora do portfólio). MVP estático e local: prova para imprimir em A4, com gabarito do professor.

## O que gera

**Matemática** (enunciado, resposta e resolução conferidos por teste):
- Raiz quadrada exata (quadrado perfeito) e aproximada com 2 casas
- Quadrado perfeito (n²)
- Teorema de Pitágoras (ternos gerados: a = m²−n², b = 2mn, c = m²+n²)
- Perímetro de triângulo e área de retângulo
- Simplificação de frações (maior divisor comum)
- Porcentagem

**Interpretação de texto (português):** história montada por slots — protagonista (padrão: Ana), idade, amiga/amigo, cor do vestido, lugar (caverna, floresta…), objetivo, objeto levado, animal no caminho e momento do dia. Cada frase consome um fato; as 8 perguntas nascem dos fatos, então **toda resposta está literalmente no texto** (garantido por teste).

## Modo com IA (externo e opcional)

Seção separada na tela: monta o prompt estruturado completo (papel, temas, quantidade, história com fatos obrigatórios, formato prova/gabarito) para copiar e colar num chat de IA da conta do professor. Nenhuma IA roda dentro do app — sem chave, sem custo, sem servidor.

## Concorrência verificada (12/12/2026)

- Math-Aids (inglês): matemática aleatória com PDF e gabarito — não combina seed por aluno nem história em PT.
- Toda Matéria / Brasil Escola: bibliotecas fixas de exercícios com gabarito — não geram versões únicas.
- Apps brasileiros (Criar Atividades, Gerador de Provas, Professor PDF): montam de modelos/biblioteca/OCR — sem geração parametrizada nem seed verificados.
- QuestionWell / MagicSchool: geram com IA, em inglês, sem seed por aluno nas páginas abertas.

Buraco: PT-BR + offline/sem IA + matemática parametrizada com gabarito + seed por versão + história com perguntas derivadas dos fatos.

## Comandos

```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run build
```

## Libs (puras e testadas)

| Arquivo | Responsabilidade |
|---|---|
| `src/lib/rng.ts` | Hash da seed + PRNG mulberry32, inteiro/escolha/embaralhar |
| `src/lib/math.ts` | 8 geradores de questões com resposta e solução |
| `src/lib/story.ts` | História por slots + perguntas derivadas dos fatos |
| `src/lib/prova.ts` | Montagem da prova pela seed + prompt do modo IA externo |

## v2 — montador por tema (12/12/2026)

A professora especifica; o sistema sorteia. Tela em três blocos:

1. **Tema × quantidade** para 16 temas de matemática (raiz quadrada exata/aproximada, quadrado perfeito, triângulo retângulo/Pitágoras, classificação/perímetro/área/ângulos de triângulo, retângulo, paralelogramo, trapézio, círculo, frações, porcentagem, equação do 1º grau), com **dificuldade** (fácil/médio/desafio muda as faixas numéricas) e **figuras SVG geradas dos mesmos parâmetros** do enunciado (triângulos com lados etiquetados, retângulo em grade, círculo com raio, barra de fração).
2. **História configurável**: tema da aventura (caverna, floresta, praia, espaço, cidade, montanha), protagonista, idade, acompanhante, cor do vestido, lugar, objeto e animal — campo preenchido fica **travado**, vazio sorteia; perguntas derivam dos fatos.
3. **Prompt Studio**: formulário estruturado (Tema · Objetivo/por que · Formato de volta · Turma/tempo · Observações) que monta o prompt completo em blocos (Papel, Contexto, Objetivo, Tarefa, Regras, Como deve voltar) com botões **copiar** e **copiar + abrir o ChatGPT**.

Diferencial declarado: biblioteca fixa (Toda Matéria/Brasil Escola) é copiável; aqui a questão **não existe antes da seed** — versão A/B/C por turma/aluno não se copia. Premissa de mercado registrada em `../NOTAS.md`.

## Roadmap

1. Piloto com uma professora real (ano escolar, temas da BNCC).
2. História em inglês e espanhol (novos bancos de slots).
3. Gabarito em página separada para impressão; nº de questões por tema.
4. Exportar `.docx`/PDF dedicado.

## Stack

React 19 · Vite 7 · TypeScript estrito · Vitest. Sem dependência nova sem justificar.
