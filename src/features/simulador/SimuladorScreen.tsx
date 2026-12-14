"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle, Minus, PiggyBank, Plus } from "lucide-react";
import { ConfigPrecosService } from "@/services/configPrecosService";
import { PLANOS_PADRAO, type PlanoConfig } from "@/types/configPrecos";
import { TopBar } from "@/features/landing/TopBar";
import { WHATSAPP_VISITA } from "@/features/landing/landing.data";
import { evaClass } from "@/features/rotina/EvaCard";
import type { CorEva } from "@/features/rotina/momentos";
import {
  PRESETS,
  SUBTITULO_TIPO,
  calcularSimulacao,
  formatBRLCompacto,
  inferirModo,
  type Modo,
  type ResultadoSimulacao,
} from "./precos";
import styles from "./simulador.module.css";

const LIMITES: Record<Modo, { min: number; max: number }> = {
  meses: { min: 1, max: 24 },
  dias: { min: 1, max: 30 },
};

const CORES: CorEva[] = ["sun", "sky", "grass", "lilac"];

const MESES_CURTOS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

export function SimuladorScreen() {
  const [planos, setPlanos] = useState<PlanoConfig[]>(PLANOS_PADRAO);
  const [planoNome, setPlanoNome] = useState(PLANOS_PADRAO[0].nome);
  const [modo, setModo] = useState<Modo>("meses");
  const [qtd, setQtd] = useState(6);
  const [mesInicial, setMesInicial] = useState<number | null>(null);

  useEffect(() => {
    let cancelado = false;
    const nomeInicial = PLANOS_PADRAO[0].nome;
    ConfigPrecosService.listPlanos().then((lista) => {
      if (cancelado || lista.length === 0) return;
      const escolhido = lista.some((p) => p.nome === nomeInicial)
        ? nomeInicial
        : lista[0].nome;
      setPlanos(lista);
      setPlanoNome(escolhido);
      setModo(inferirModo(escolhido));
    });
    const frame = requestAnimationFrame(() =>
      setMesInicial(new Date().getMonth()),
    );
    return () => {
      cancelado = true;
      cancelAnimationFrame(frame);
    };
  }, []);

  const indicePlano = Math.max(
    0,
    planos.findIndex((p) => p.nome === planoNome),
  );
  const plano = planos[indicePlano];
  const corPlano = CORES[indicePlano % CORES.length];
  const resultado = useMemo<ResultadoSimulacao>(
    () => calcularSimulacao(plano, modo, qtd),
    [plano, modo, qtd],
  );

  const unidade = modo === "meses" ? "meses" : "dias";
  const unidadeSing = modo === "meses" ? "mês" : "dia";
  const limites = LIMITES[modo];
  const presets = PRESETS[modo];

  function trocarModo(next: Modo) {
    setModo(next);
    setQtd(next === "meses" ? 6 : 10);
  }

  function selecionarPlano(nome: string) {
    setPlanoNome(nome);
    const modoDoPlano = inferirModo(nome);
    if (modoDoPlano !== modo) trocarModo(modoDoPlano);
  }

  function ajustar(delta: number) {
    setQtd((q) => Math.min(limites.max, Math.max(limites.min, q + delta)));
  }

  function rotuloFicha(i: number): string {
    if (modo === "dias" || mesInicial === null) return String(i + 1);
    return MESES_CURTOS[(mesInicial + i) % 12];
  }

  return (
    <div className="rotina">
      <TopBar />
      <main className={styles.main}>
        <header className={styles.head}>
          <h1 className={styles.title}>Quanto ficaria?</h1>
          <p className={styles.lead}>
            Escolha o plano e o período. Os valores são os de referência da
            escola, sem compromisso.
          </p>
        </header>

        <div className={styles.layout}>
          <div className={styles.board}>
            <fieldset className={styles.group}>
              <legend className={styles.legend}>Plano</legend>
              <div className={styles.planos}>
                {planos.map((p, i) => {
                  const ativo = planoNome === p.nome;
                  return (
                    <button
                      key={p.nome}
                      type="button"
                      aria-pressed={ativo}
                      className={`${evaClass(CORES[i % CORES.length])} ${styles.plano}`}
                      onClick={() => selecionarPlano(p.nome)}
                    >
                      <span className={styles.planoNome}>{p.nome}</span>
                      <span className={styles.planoSub}>
                        {SUBTITULO_TIPO[p.tipo]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className={styles.group}>
              <legend className={styles.legend}>Como quer calcular?</legend>
              <div className={styles.segmented}>
                {(["meses", "dias"] as Modo[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={modo === m}
                    className={styles.segment}
                    onClick={() => trocarModo(m)}
                  >
                    {m === "meses" ? "Por meses" : "Dias avulsos"}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className={styles.group}>
              <legend className={styles.legend}>Quantidade de {unidade}</legend>
              <div className={styles.counterRow}>
                <button
                  type="button"
                  className={styles.counterBtn}
                  onClick={() => ajustar(-1)}
                  disabled={qtd <= limites.min}
                  aria-label={`Menos um ${unidadeSing}`}
                >
                  <Minus size={22} strokeWidth={3} />
                </button>
                <label className={styles.counterBox}>
                  <input
                    className={styles.counterInput}
                    inputMode="numeric"
                    value={qtd}
                    onChange={(e) => {
                      const n = Number(e.target.value.replace(/\D/g, ""));
                      setQtd(
                        Number.isNaN(n)
                          ? limites.min
                          : Math.min(
                              limites.max,
                              Math.max(limites.min, n || limites.min),
                            ),
                      );
                    }}
                    aria-label={`Quantidade de ${unidade}`}
                  />
                  <span className={styles.counterUnit}>{unidade}</span>
                </label>
                <button
                  type="button"
                  className={styles.counterBtn}
                  onClick={() => ajustar(1)}
                  disabled={qtd >= limites.max}
                  aria-label={`Mais um ${unidadeSing}`}
                >
                  <Plus size={22} strokeWidth={3} />
                </button>
              </div>
              <div className={styles.presets}>
                {presets.map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={qtd === p}
                    className={styles.preset}
                    onClick={() => setQtd(p)}
                  >
                    {p} {p === 1 ? unidadeSing : unidade}
                  </button>
                ))}
              </div>
              <ol
                className={styles.fichas}
                data-cor={corPlano}
                aria-hidden
              >
                {Array.from({ length: qtd }, (_, i) => (
                  <li key={i} className={styles.ficha}>
                    {rotuloFicha(i)}
                  </li>
                ))}
              </ol>
              <p className={styles.fichasNote}>
                {modo === "meses"
                  ? "Uma ficha por mês, a partir de agora."
                  : "Uma ficha por dia na escola."}
              </p>
            </fieldset>
          </div>

          <aside className={styles.tag} aria-live="polite">
            <span className={styles.tagHole} aria-hidden />
            <p className={styles.tagPlan}>{plano.nome}</p>
            <div className={styles.tagMain}>
              <span className={styles.tagLabel}>Por {unidadeSing}</span>
              <span className={styles.tagValue}>
                {formatBRLCompacto(resultado.porUnidade)}
              </span>
            </div>
            <dl className={styles.tagRows}>
              <div>
                <dt>
                  Total · {qtd} {qtd === 1 ? unidadeSing : unidade}
                </dt>
                <dd>{formatBRLCompacto(resultado.total)}</dd>
              </div>
              {resultado.economia > 0 && (
                <div>
                  <dt>Sem desconto</dt>
                  <dd className={styles.struck}>
                    {formatBRLCompacto(resultado.totalCheio)}
                  </dd>
                </div>
              )}
            </dl>
            {resultado.economia > 0 && (
              <p className={styles.saving}>
                <PiggyBank size={18} strokeWidth={2.5} aria-hidden />
                Economia de {formatBRLCompacto(resultado.economia)}
                {resultado.descontoRotulo
                  ? ` no ${resultado.descontoRotulo}`
                  : ""}
              </p>
            )}
            <a
              href={WHATSAPP_VISITA}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.cta}
            >
              <MessageCircle size={20} strokeWidth={2.5} aria-hidden />
              Agendar uma visita
            </a>
            <Link href="/#planos" className={styles.plansLink}>
              Ver o que cada plano inclui
              <ArrowRight size={16} strokeWidth={2.5} aria-hidden />
            </Link>
            <p className={styles.disclaimer}>
              Valores de referência. A proposta final é combinada na visita.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
