import { describe, expect, it } from "vitest";
import { GERADORES, TEMA_LABELS, gerarPorTemas, regraDeTres } from "./math";
import { criarRng } from "./rng";

const isPosInt = (n: unknown) => typeof n === "number" && Number.isInteger(n) && n > 0;

describe("benchmark T01: regra de três", () => {
  it("R3-001/R3-003: exports and registers the generator", () => {
    expect(typeof regraDeTres).toBe("function");
    expect(GERADORES["regra-de-tres"]).toBe(regraDeTres);
    expect(typeof TEMA_LABELS["regra-de-tres"]).toBe("string");
    expect(TEMA_LABELS["regra-de-tres"].trim().length).toBeGreaterThan(0);
  });

  it("R3-002/R3-004: generates a correct deterministic direct proportion", () => {
    for (const difficulty of ["facil", "medio", "desafio"] as const) {
      for (let s = 0; s < 30; s += 1) {
        const seed = `r3-${difficulty}-${s}`;
        const q = regraDeTres(criarRng(seed), "id-x", difficulty);
        expect(q.id).toBe("id-x");
        expect(q.kind).toBe("regra-de-tres");
        expect(typeof q.statement).toBe("string");
        expect(q.statement.length).toBeGreaterThan(10);
        expect(typeof q.solution).toBe("string");
        expect(q.solution.length).toBeGreaterThan(5);
        const p = q.params as Record<string, unknown>;
        expect(p).toBeTruthy();
        expect(isPosInt(p.a)).toBe(true);
        expect(isPosInt(p.b)).toBe(true);
        expect(isPosInt(p.c)).toBe(true);
        expect(isPosInt(p.resposta)).toBe(true);
        const a = p.a as number, b = p.b as number, c = p.c as number, resposta = p.resposta as number;
        expect(b % a).toBe(0);
        expect(resposta).toBe((b / a) * c);
        expect(q.answer).toBe(String(resposta));
        expect(q.statement).toContain(String(a));
        expect(q.statement).toContain(String(b));
        expect(q.statement).toContain(String(c));
        const q2 = regraDeTres(criarRng(seed), "id-x", difficulty);
        expect(q2).toEqual(q);
      }
    }
  });

  it("R3-004: works through gerarPorTemas with unique statements", () => {
    const qs = gerarPorTemas(criarRng("turma-x"), [{ tema: "regra-de-tres", quantidade: 5 }], "medio");
    expect(qs).toHaveLength(5);
    expect(qs.every((q) => q.kind === "regra-de-tres")).toBe(true);
    expect(new Set(qs.map((q) => q.statement)).size).toBe(5);
  });
});
