export type Rng = () => number;

/** Hash FNV-1a de 32 bits sobre a string-semente. */
export function hashSeed(seed: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** PRNG mulberry32: mesma seed, mesma sequência — base do "anti-cópia". */
export function criarRng(seed: string): Rng {
  let estado = hashSeed(seed) || 1;
  return () => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Inteiro inclusivo entre min e max. */
export function inteiro(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function escolher<T>(rng: Rng, itens: readonly T[]): T {
  return itens[inteiro(rng, 0, itens.length - 1)];
}

/** Embaralha uma cópia do array (Fisher-Yates com a RNG dada). */
export function embaralhar<T>(rng: Rng, itens: readonly T[]): T[] {
  const copia = [...itens];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = inteiro(rng, 0, i);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}
