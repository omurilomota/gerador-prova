import { useMemo, useState } from "react";
import { montarPromptIA, montarProva, type Prova } from "@/lib/prova";

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

function seedAleatoria(): string {
  const hoje = new Date();
  const trecho = Math.random().toString(36).slice(2, 8);
  return `${hoje.getFullYear()}-${MESES[hoje.getMonth()]}-${trecho}`;
}

export default function App() {
  const [seed, setSeed] = useState("2026-marco-turma-9a");
  const [quantidade, setQuantidade] = useState(6);
  const [incluirHistoria, setIncluirHistoria] = useState(true);
  const [protagonista, setProtagonista] = useState("Ana");
  const [mostrarGabarito, setMostrarGabarito] = useState(true);
  const [copiado, setCopiado] = useState(false);
  const [prova, setProva] = useState<Prova | null>(null);

  const opcoes = useMemo(
    () => ({ seed, quantidadeMatematica: quantidade, incluirHistoria, protagonista }),
    [seed, quantidade, incluirHistoria, protagonista],
  );

  const promptIA = useMemo(() => montarPromptIA(opcoes), [opcoes]);

  function gerar() {
    setProva(montarProva(opcoes));
    setCopiado(false);
  }

  async function copiarPrompt() {
    try {
      await navigator.clipboard.writeText(promptIA);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <div className="wrap">
      <header>
        <h1>Gerador de Prova</h1>
        <p>
          Prova mensal nova para cada versão — sem IA generativa. Os exercícios nascem de regras
          matemáticas com números sorteados por uma <strong>semente</strong>: a mesma semente refaz a
          mesma prova; sementes diferentes (versão A, B, C…) geram questões diferentes, então copiar do
          vizinho não resolve. A história tem perguntas cujas respostas estão no próprio texto.
        </p>
      </header>

      <section className="controls no-print" aria-labelledby="configurar">
        <h2 id="configurar" className="sr-only" style={{ position: "absolute", left: "-9999px" }}>Configurar prova</h2>
        <div className="controls-row">
          <div className="field">
            <label htmlFor="seed">Semente (versão da prova)</label>
            <input id="seed" value={seed} onChange={(e) => setSeed(e.target.value)} placeholder="Ex.: 2026-marco-turma-9a-versao-b" />
          </div>
          <div className="field" style={{ flex: "0 1 160px" }}>
            <label htmlFor="quantidade">Questões de matemática</label>
            <input
              id="quantidade" type="number" min={1} max={30} value={quantidade}
              onChange={(e) => setQuantidade(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
            />
          </div>
          <div className="field" style={{ flex: "0 1 200px" }}>
            <label htmlFor="protagonista">Protagonista (padrão: Ana)</label>
            <input id="protagonista" value={protagonista} onChange={(e) => setProtagonista(e.target.value)} />
          </div>
          <label className="checkbox">
            <input type="checkbox" checked={incluirHistoria} onChange={(e) => setIncluirHistoria(e.target.checked)} />
            História de interpretação
          </label>
          <label className="checkbox">
            <input type="checkbox" checked={mostrarGabarito} onChange={(e) => setMostrarGabarito(e.target.checked)} />
            Mostrar gabarito
          </label>
        </div>
        <div className="actions">
          <button type="button" onClick={gerar}>Gerar prova</button>
          <button
            type="button" className="secondary"
            onClick={() => { const nova = seedAleatoria(); setSeed(nova); setProva(montarProva({ ...opcoes, seed: nova })); }}
          >
            Nova semente (outra versão)
          </button>
          <button type="button" className="secondary" onClick={() => window.print()} disabled={!prova}>
            Imprimir / salvar PDF
          </button>
        </div>
      </section>

      {prova ? (
        <main className="sheet" aria-label="Prova gerada">
          <div className="sheet-head">
            <h2>Prova mensal — Matemática{prova.story ? " e Leitura" : ""}</h2>
            <div className="blank-row">
              <span>Aluno(a): <span className="blank" aria-hidden="true">&nbsp;</span></span>
              <span>Turma: <span className="blank" aria-hidden="true">&nbsp;</span></span>
              <span>Data: ____/____/________</span>
            </div>
            <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 0 }}>
              Versão da prova: {prova.seed || "—"} · Respostas à caneta. Boa prova!
            </p>
          </div>

          <h3>Parte 1 — Matemática</h3>
          <ol>
            {prova.math.map((q) => (
              <li key={q.id}>{q.statement}</li>
            ))}
          </ol>

          {prova.story ? (
            <>
              <h3>Parte 2 — Leitura e interpretação</h3>
              <div className="story" aria-label={prova.story.title}>
                {prova.story.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <ol start={prova.math.length + 1}>
                {prova.story.questions.map((q) => (
                  <li key={q.question}>{q.question}</li>
                ))}
              </ol>
            </>
          ) : null}

          {mostrarGabarito ? (
            <section className="answer-key" aria-label="Gabarito do professor">
              <h3>Gabarito (somente do professor)</h3>
              <ol>
                {prova.math.map((q) => (
                  <li key={q.id}>
                    <strong>{q.answer}</strong>
                    <span className="solution">{q.solution}</span>
                  </li>
                ))}
                {prova.story?.questions.map((q) => (
                  <li key={q.question}>
                    {q.question} <strong>{q.answer}</strong>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </main>
      ) : (
        <p style={{ marginTop: 24, color: "var(--muted)" }}>
          Ajuste a semente e clique em <strong>Gerar prova</strong>. Dica anti-cópia: use uma semente por versão (…-versao-a, …-versao-b) e imprima uma prova por aluno ou por fileira.
        </p>
      )}

      <section className="prompt-box no-print" aria-labelledby="modo-ia">
        <h2 id="modo-ia">E se eu quiser gerar com IA? (modo externo, opcional)</h2>
        <p>
          O núcleo deste gerador não usa IA — é regra + sorteio, funciona offline e o gabarito é exato.
          Mas, se você preferir o caminho criativo, este botão monta o <strong>prompt completo e estruturado</strong>:
          você copia, cola no ChatGPT/Claude da sua conta e recebe a prova com gabarito separado. Nenhuma IA roda aqui dentro.
        </p>
        <pre className="prompt-text">{promptIA}</pre>
        <div className="actions" style={{ marginTop: 12 }}>
          <button type="button" onClick={copiarPrompt}>{copiado ? "Prompt copiado ✓" : "Copiar prompt pronto"}</button>
          <a className="button-link secondary" href="https://chatgpt.com/" target="_blank" rel="noreferrer">Abrir o ChatGPT</a>
        </div>
      </section>

      <footer>
        MVP local: nada sai do seu navegador. Nomes de alunos não são salvos (a versão é a semente, não o aluno).
        Próximos passos: inglês/espanhol na história, mais temas, exportar gabarito em página separada.
      </footer>
    </div>
  );
}
