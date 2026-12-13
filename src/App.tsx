import { useMemo, useState } from "react";
import Figure from "@/components/Figure";
import { BANCAS, type BancaId } from "@/lib/bancas";
import { TEMA_LABELS, type Difficulty, type SelecaoTema } from "@/lib/math";
import { montarPromptIA, montarProva, type Prova, type PromptExtra } from "@/lib/prova";
import {
  AMIGOS,
  ANIMAIS,
  CORES_VESTIDO,
  OBJETOS,
  TEMAS_HISTORIA,
  todosLugares,
  type StoryConfig,
  type TemaId,
} from "@/lib/story";

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

function seedAleatoria(): string {
  const hoje = new Date();
  return `${hoje.getFullYear()}-${MESES[hoje.getMonth()]}-${Math.random().toString(36).slice(2, 8)}`;
}

const QUANTIDADES_INICIAIS: Record<string, number> = Object.fromEntries(
  Object.keys(TEMA_LABELS).map((tema) => [tema, tema === "pitagoras" || tema === "raiz-quadrada-perfeita" ? 2 : 0]),
);

export default function App() {
  const [seed, setSeed] = useState("2026-marco-turma-9a");
  const [dificuldade, setDificuldade] = useState<Difficulty>("medio");
  const [quantidades, setQuantidades] = useState<Record<string, number>>(QUANTIDADES_INICIAIS);
  const [incluirHistoria, setIncluirHistoria] = useState(true);
  const [banca, setBanca] = useState<BancaId>("enem");
  const [qtdHistoria, setQtdHistoria] = useState(2);
  const [mostrarGabarito, setMostrarGabarito] = useState(true);
  const [prova, setProva] = useState<Prova>(() =>
    montarProva({
      seed: "2026-marco-turma-9a",
      selecao: [
        { tema: "pitagoras", quantidade: 2 },
        { tema: "raiz-quadrada-perfeita", quantidade: 2 },
      ],
      dificuldade: "medio",
      incluirHistoria: true,
      historia: { protagonista: "Ana" },
      banca: "enem",
      quantidadeHistoriaItens: 2,
    }),
  );
  const [erro, setErro] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  // História configurável (vazio = sorteio; preenchido = travado)
  const [protagonista, setProtagonista] = useState("Ana");
  const [temaHistoria, setTemaHistoria] = useState<TemaId | "">("");
  const [idadeTxt, setIdadeTxt] = useState("");
  const [amigo, setAmigo] = useState("");
  const [cor, setCor] = useState("");
  const [lugar, setLugar] = useState("");
  const [objeto, setObjeto] = useState("");
  const [animal, setAnimal] = useState("");

  // Prompt Studio (modo externo)
  const [objetivo, setObjetivo] = useState("Prova mensal inédita anti-cópia: cada aluno recebe uma versão diferente, com números e nomes diferentes.");
  const [formato, setFormato] = useState("1) PROVA numerada sem respostas. 2) Linha: --- GABARITO ---. 3) GABARITO com a conta curta de cada item.");
  const [turma, setTurma] = useState("");
  const [tempo, setTempo] = useState("");
  const [observacoes, setObservacoes] = useState("");

  const selecao: SelecaoTema[] = useMemo(
    () => Object.entries(quantidades).filter(([, q]) => q > 0).map(([tema, quantidade]) => ({ tema, quantidade })),
    [quantidades],
  );

  const historiaConfig: StoryConfig = useMemo(() => {
    const idade = idadeTxt.trim() ? Number(idadeTxt) : undefined;
    return {
      protagonista,
      ...(temaHistoria ? { tema: temaHistoria } : {}),
      ...(idade !== undefined && Number.isFinite(idade) ? { idade } : {}),
      ...(amigo ? { amigoNome: amigo } : {}),
      ...(cor ? { corVestido: cor } : {}),
      ...(lugar ? { lugar } : {}),
      ...(objeto ? { objeto } : {}),
      ...(animal ? { animal } : {}),
    };
  }, [protagonista, temaHistoria, idadeTxt, amigo, cor, lugar, objeto, animal]);

  const opcoes = useMemo(
    () => ({ seed, selecao, dificuldade, incluirHistoria, historia: historiaConfig, banca, quantidadeHistoriaItens: qtdHistoria }),
    [seed, selecao, dificuldade, incluirHistoria, historiaConfig, banca, qtdHistoria],
  );

  const promptExtra: PromptExtra = useMemo(
    () => ({ objetivo, formato, turma, tempo, observacoes }),
    [objetivo, formato, turma, tempo, observacoes],
  );
  const promptIA = useMemo(() => montarPromptIA(opcoes, promptExtra), [opcoes, promptExtra]);

  function gerar() {
    if (selecao.length === 0) {
      setErro("Escolha pelo menos um tema de matemática com quantidade maior que zero.");
      return;
    }
    setErro(null);
    setProva(montarProva(opcoes));
    setCopiado(false);
  }

  async function copiarEAbrirChat() {
    try {
      await navigator.clipboard.writeText(promptIA);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
    window.open("https://chatgpt.com/", "_blank", "noopener,noreferrer");
  }

  async function copiarPrompt() {
    try {
      await navigator.clipboard.writeText(promptIA);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  const selectHistoria = (
    id: string,
    label: string,
    valor: string,
    aoMudar: (v: string) => void,
    opcoesLista: string[],
  ) => (
    <div className="field" key={id}>
      <label htmlFor={id}>{label} (vazio = sorteia)</label>
      <select id={id} value={valor} onChange={(e) => aoMudar(e.target.value)}>
        <option value="">Sortear</option>
        {opcoesLista.map((op) => (
          <option key={op} value={op}>{op}</option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="wrap">
      <header className="topbar-simple">
        <div>
          <h1>Gerador de Prova</h1>
          <p>Monte, gere outra versão pela semente e imprima com gabarito.</p>
        </div>
        <p className="topbar-note">sem IA · questão inédita a cada semente</p>
      </header>

      <div className="builder-layout">
      <section className="controls no-print" aria-label="Montar prova">
        <div className="controls-row">
          <div className="field">
            <label htmlFor="seed">Semente (versão da prova)</label>
            <input id="seed" value={seed} onChange={(e) => setSeed(e.target.value)} placeholder="Ex.: 2026-marco-turma-9a-versao-b" />
          </div>
          <div className="field" style={{ flex: "0 1 180px" }}>
            <label htmlFor="dificuldade">Dificuldade</label>
            <select id="dificuldade" value={dificuldade} onChange={(e) => setDificuldade(e.target.value as Difficulty)}>
              <option value="facil">Fácil</option>
              <option value="medio">Médio</option>
              <option value="desafio">Desafio</option>
            </select>
          </div>
          <div className="field" style={{ flex: "0 1 190px" }}>
            <label htmlFor="banca">Perfil de banca (História)</label>
            <select id="banca" value={banca} onChange={(e) => setBanca(e.target.value as BancaId)}>
              {Object.values(BANCAS).map((perfil) => (
                <option key={perfil.id} value={perfil.id}>{perfil.rotulo}</option>
              ))}
            </select>
          </div>
          <div className="field" style={{ flex: "0 1 150px" }}>
            <label htmlFor="qtdHistoria">Itens de História</label>
            <input
              id="qtdHistoria" type="number" min={0} max={10} value={qtdHistoria}
              onChange={(e) => setQtdHistoria(Math.max(0, Math.min(10, Number(e.target.value) || 0)))}
            />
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

        <fieldset className="topic-box">
          <legend>Matemática — tema × quantidade</legend>
          <div className="topic-grid">
            {Object.entries(TEMA_LABELS).map(([tema, rotulo]) => (
              <label key={tema} className="topic-item">
                <span>{rotulo}</span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={quantidades[tema] ?? 0}
                  aria-label={`Quantidade de questões de ${rotulo}`}
                  onChange={(e) =>
                    setQuantidades((atual) => ({
                      ...atual,
                      [tema]: Math.max(0, Math.min(20, Number(e.target.value) || 0)),
                    }))
                  }
                />
              </label>
            ))}
          </div>
        </fieldset>

        {incluirHistoria ? (
          <fieldset className="topic-box">
            <legend>História — trave o que importa; o resto sorteia</legend>
            <div className="controls-row">
              <div className="field">
                <label htmlFor="protagonista">Protagonista</label>
                <input id="protagonista" value={protagonista} onChange={(e) => setProtagonista(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="temaHistoria">Tema da aventura</label>
                <select id="temaHistoria" value={temaHistoria} onChange={(e) => setTemaHistoria(e.target.value as TemaId | "")}>
                  <option value="">Sortear tema</option>
                  {Object.entries(TEMAS_HISTORIA).map(([id, tema]) => (
                    <option key={id} value={id}>{tema.label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="idade">Idade (vazio = sorteia)</label>
                <input id="idade" type="number" min={5} max={15} value={idadeTxt} placeholder="Sortear" onChange={(e) => setIdadeTxt(e.target.value)} />
              </div>
              {selectHistoria("amigo", "Amiga/amigo", amigo, setAmigo, AMIGOS.map((a) => a.nome))}
              {selectHistoria("cor", "Cor do vestido", cor, setCor, [...CORES_VESTIDO])}
              {selectHistoria("lugar", "Lugar", lugar, setLugar, todosLugares())}
              {selectHistoria("objeto", "Objeto levado", objeto, setObjeto, [...OBJETOS])}
              {selectHistoria("animal", "Animal no caminho", animal, setAnimal, [...ANIMAIS])}
            </div>
          </fieldset>
        ) : null}

        {erro ? <p className="warning-inline" role="alert">{erro}</p> : null}

        <div className="actions">
          <button type="button" onClick={gerar}>Gerar prova</button>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              const nova = seedAleatoria();
              setSeed(nova);
              if (selecao.length > 0) {
                setProva(montarProva({ ...opcoes, seed: nova }));
                setErro(null);
              }
            }}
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
              Versão da prova: {prova.seed || "—"} · Dificuldade: {prova.difficulty}. Boa prova!
            </p>
          </div>

          <h3>Parte 1 — Matemática</h3>
          <ol>
            {prova.math.map((q) => (
              <li key={q.id}>
                {q.statement}
                {q.figure ? (
                  <span className="figure-box">
                    <Figure data={q.figure} />
                  </span>
                ) : null}
              </li>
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

          {prova.itensHistoria.length > 0 ? (
            <>
              <h3>Parte 3 — História · estilo {BANCAS[prova.banca].rotulo}</h3>
              <div className="hist-itens">
                {prova.itensHistoria.map((item) => (
                  <article key={item.id} className="hist-item">
                    <p className="hist-estimulo">{item.estimulo}</p>
                    <p className="hist-comando">{item.comando}</p>
                    <ol type="A" className="hist-alts">
                      {item.alternativas.map((alt) => (
                        <li key={alt}>{alt}</li>
                      ))}
                    </ol>
                  </article>
                ))}
              </div>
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
                {prova.itensHistoria.map((item) => (
                  <li key={item.id}>
                    História ({item.tema}): <strong>{item.gabarito}) {item.corretaTexto}</strong>
                    <span className="solution">{item.explicacao}</span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </main>
      ) : (
        <p style={{ color: "var(--muted)" }}>
          Escolha os temas acima e clique em <strong>Gerar prova</strong>. Dica anti-cópia: uma semente por versão (…-versao-a, …-versao-b) e uma prova por aluno ou por fileira.
        </p>
      )}
      </div>

      <section className="prompt-box no-print" aria-labelledby="modo-ia">
        <h2 id="modo-ia">Quer outro tema ou formato? Gere com IA externa (um clique)</h2>
        <p>
          O núcleo acima não usa IA — tema e figura nascem de regra, com gabarito exato. Para qualquer coisa
          fora do catálogo, preencha a estrutura abaixo: o prompt sai montado, você copia e cola no chat.
          Nenhuma IA roda dentro deste app.
        </p>
        <div className="controls-row">
          <div className="field">
            <label htmlFor="pObjetivo">Por que / objetivo da prova</label>
            <input id="pObjetivo" value={objetivo} onChange={(e) => setObjetivo(e.target.value)} />
          </div>
          <div className="field" style={{ flex: "0 1 200px" }}>
            <label htmlFor="pTurma">Turma/ano</label>
            <input id="pTurma" value={turma} placeholder="Ex.: 9º ano B" onChange={(e) => setTurma(e.target.value)} />
          </div>
          <div className="field" style={{ flex: "0 1 170px" }}>
            <label htmlFor="pTempo">Tempo de prova</label>
            <input id="pTempo" value={tempo} placeholder="Ex.: 50 min" onChange={(e) => setTempo(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="pFormato">Como deve voltar (formato de saída)</label>
          <input id="pFormato" value={formato} onChange={(e) => setFormato(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="pObservacoes">Observações livres (regras suas)</label>
          <textarea
            id="pObservacoes"
            rows={3}
            value={observacoes}
            placeholder="Ex.: usar triângulo retângulo com hipotenusa 13; sem calculadora; história em uma caverna com uma lanterna."
            onChange={(e) => setObservacoes(e.target.value)}
          />
        </div>
        <pre className="prompt-text">{promptIA}</pre>
        <div className="actions" style={{ marginTop: 12 }}>
          <button type="button" onClick={copiarEAbrirChat}>
            {copiado ? "Copiado! Abrindo o ChatGPT…" : "Copiar prompt e abrir o ChatGPT"}
          </button>
          <button type="button" className="secondary" onClick={copiarPrompt}>
            {copiado ? "Prompt copiado ✓" : "Só copiar o prompt"}
          </button>
          <a className="button-link secondary" href="https://chatgpt.com/" target="_blank" rel="noreferrer">Abrir o ChatGPT</a>
        </div>
        <p style={{ fontSize: 13 }}>
          No chat, cole com <strong>Ctrl+V</strong> e envie. O prompt já pede prova e gabarito separados.
        </p>
      </section>

      <footer>
        MVP local: nada sai do seu navegador. Nomes de alunos não são salvos (a versão é a semente, não o aluno).
        Próximos passos: inglês/espanhol na história, múltipla escolha com distratores, gabarito em página separada.
      </footer>
    </div>
  );
}
