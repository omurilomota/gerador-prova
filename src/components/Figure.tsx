import type { FigureData } from "@/lib/math";

type Ponto = { x: number; y: number };

/** Converte um triângulo de lados [a=AB, b=AC, c=BC] para coordenadas num viewBox 240×160. */
function triangulo(sides: [number, number, number]): { a: Ponto; b: Ponto; c: Ponto } {
  const [ab, ac, bc] = sides;
  const ax = ((ab * ab + ac * ac - bc * bc) / (2 * ab)) * -1; // x do vértice C a partir de A
  const cx = -ax;
  const cy = Math.sqrt(Math.max(0, ac * ac - cx * cx));
  const brutos: Ponto[] = [
    { x: 0, y: 0 },
    { x: ab, y: 0 },
    { x: cx, y: cy },
  ];
  const maxX = Math.max(...brutos.map((p) => p.x));
  const maxY = Math.max(...brutos.map((p) => p.y));
  const escala = Math.min(190 / Math.max(maxX, 0.01), 110 / Math.max(maxY, 0.01));
  const desloca = (p: Ponto): Ponto => ({ x: 25 + p.x * escala, y: 135 - p.y * escala });
  const [a, b, c] = brutos.map(desloca);
  return { a, b, c };
}

function pontoMedio(p: Ponto, q: Ponto): Ponto {
  return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
}

function direcao(de: Ponto, para: Ponto): Ponto {
  const dx = para.x - de.x;
  const dy = para.y - de.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

export default function Figure({ data }: { data: FigureData }) {
  const tinta = "#1c1a15";

  if (data.type === "triangle") {
    const { a, b, c } = triangulo(data.sides);
    const [ab, ac, bc] = data.sides;
    const centroide = { x: (a.x + b.x + c.x) / 3, y: (a.y + b.y + c.y) / 3 };
    // Rótulo paralelo à aresta, para FORA dela (normal que afasta do centroide),
    // com halo da cor do papel: como desenho técnico — nunca sobre o traço,
    // e em triângulo fino os rótulos das laterais não se sobrepõem.
    const rotulo = (p: Ponto, q: Ponto, texto: string) => {
      const m = pontoMedio(p, q);
      const dir = direcao(centroide, m);
      const x = Math.min(220, Math.max(20, m.x + dir.x * 15));
      const y = Math.min(152, Math.max(12, m.y + dir.y * 15));
      let angulo = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
      if (angulo > 90) angulo -= 180;
      if (angulo < -90) angulo += 180;
      return (
        <text
          key={texto}
          x={x}
          y={y}
          fontSize={12.5}
          fontWeight={700}
          fill={tinta}
          textAnchor="middle"
          dominantBaseline="middle"
          stroke="#fffdf8"
          strokeWidth={4}
          paintOrder="stroke"
          strokeLinejoin="round"
          transform={`rotate(${angulo} ${x} ${y})`}
        >
          {texto}
        </text>
      );
    };
    const u = direcao(a, b);
    const v = direcao(a, c);
    const s = 14;
    return (
      <svg viewBox="0 0 240 160" role="img" aria-label={`Triângulo de lados ${ab}, ${ac} e ${bc} centímetros`} className="figure-svg">
        <polygon
          points={`${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y}`}
          fill="rgba(45,90,61,0.08)"
          stroke={tinta}
          strokeWidth={2}
        />
        {data.right ? (
          <polyline
            points={`${a.x + u.x * s},${a.y + u.y * s} ${a.x + u.x * s + v.x * s},${a.y + u.y * s + v.y * s} ${a.x + v.x * s},${a.y + v.y * s}`}
            fill="none"
            stroke={tinta}
            strokeWidth={1.5}
          />
        ) : null}
        {rotulo(a, b, `${ab} cm`)}
        {rotulo(a, c, `${ac} cm`)}
        {rotulo(b, c, `${bc} cm`)}
      </svg>
    );
  }

  if (data.type === "rectangle") {
    const escala = Math.min(190 / data.base, 110 / data.height);
    const w = data.base * escala;
    const h = data.height * escala;
    const x0 = (240 - w) / 2;
    const y0 = (160 - h) / 2;
    const linhas = [];
    for (let i = 1; i < data.base; i += 1) {
      linhas.push(<line key={`v${i}`} x1={x0 + i * escala} y1={y0} x2={x0 + i * escala} y2={y0 + h} stroke="#c9bda6" strokeWidth={1} />);
    }
    for (let i = 1; i < data.height; i += 1) {
      linhas.push(<line key={`h${i}`} x1={x0} y1={y0 + i * escala} x2={x0 + w} y2={y0 + i * escala} stroke="#c9bda6" strokeWidth={1} />);
    }
    return (
      <svg viewBox="0 0 240 160" role="img" aria-label={`Retângulo de ${data.base} por ${data.height}`} className="figure-svg">
        <rect x={x0} y={y0} width={w} height={h} fill="rgba(45,90,61,0.08)" stroke={tinta} strokeWidth={2} />
        {linhas}
        <text x={x0 + w / 2} y={y0 + h + 18} fontSize={12} fill={tinta} textAnchor="middle">
          {data.base} cm
        </text>
        <text x={Math.max(22, x0 - 10)} y={y0 + h / 2} fontSize={12} fill={tinta} textAnchor="middle" dominantBaseline="middle">
          {data.height} cm
        </text>
      </svg>
    );
  }

  if (data.type === "circle") {
    return (
      <svg viewBox="0 0 240 160" role="img" aria-label={`Círculo de raio ${data.radius} centímetros`} className="figure-svg">
        <circle cx={120} cy={80} r={58} fill="rgba(45,90,61,0.08)" stroke={tinta} strokeWidth={2} />
        <line x1={120} y1={80} x2={178} y2={80} stroke={tinta} strokeWidth={2} />
        <circle cx={120} cy={80} r={2.5} fill={tinta} />
        <text x={149} y={70} fontSize={12} fill={tinta} textAnchor="middle">
          {data.radius} cm
        </text>
      </svg>
    );
  }

  // fraction
  const total = 200;
  const seg = total / data.denominator;
  return (
    <svg viewBox="0 0 240 110" role="img" aria-label={`Fração ${data.numerator} sobre ${data.denominator} representada em barra`} className="figure-svg">
      {Array.from({ length: data.denominator }, (_, i) => (
        <rect
          key={i}
          x={20 + i * seg}
          y={30}
          width={seg}
          height={34}
          fill={i < data.numerator ? "#b34a24" : "#ffffff"}
          stroke={tinta}
          strokeWidth={1.5}
        />
      ))}
      <text x={120} y={92} fontSize={13} fill={tinta} textAnchor="middle">
        {data.numerator}/{data.denominator}
      </text>
    </svg>
  );
}
