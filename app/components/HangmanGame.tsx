"use client";

import { useState, useEffect, useCallback } from "react";

// ─── Tipi ─────────────────────────────────────────────────────────────────────
type Schermata = "menu" | "impostazioni" | "gioco";

interface ImpostazioniGioco {
  erroriMax: number;
  lunghezzaMin: number;
  lunghezzaMax: number;
}

const IMPOSTAZIONI_DEFAULT: ImpostazioniGioco = {
  erroriMax: 6,
  lunghezzaMin: 4,
  lunghezzaMax: 12,
};

const RIGHE_TASTIERA = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

async function fetchParola(min: number, max: number): Promise<string> {
  const risposta = await fetch(`/api/word?min=${min}&max=${max}`);
  if (!risposta.ok) throw new Error("Errore API");
  const dati = await risposta.json();
  return dati.parola as string;
}

// ─── Bottone stile lavagna ─────────────────────────────────────────────────────
function Bottone({
  onClick,
  children,
  disabilitato = false,
  variante = "primario",
  ruota = 0,
}: {
  onClick: () => void;
  children: React.ReactNode;
  disabilitato?: boolean;
  variante?: "primario" | "secondario" | "piccolo";
  ruota?: number;
}) {
  const stili: Record<string, React.CSSProperties> = {
    primario: {
      padding: "10px 28px",
      fontSize: "1.4rem",
      border: "2.5px solid #2d2d2d",
      boxShadow: disabilitato ? "none" : "4px 4px 0 #2d2d2d",
      background: disabilitato ? "#e0dbd0" : "#f5f0e8",
      color: disabilitato ? "#999" : "#2d2d2d",
    },
    secondario: {
      padding: "8px 22px",
      fontSize: "1.2rem",
      border: "2px solid #888",
      boxShadow: "none",
      background: "#ece8e0",
      color: "#888",
    },
    piccolo: {
      padding: "4px 14px",
      fontSize: "1rem",
      border: "2px solid #2d2d2d",
      boxShadow: disabilitato ? "none" : "2px 2px 0 #2d2d2d",
      background: "#f5f0e8",
      color: "#2d2d2d",
    },
  };

  return (
    <button
      onClick={onClick}
      disabled={disabilitato}
      className="font-bold transition-transform active:translate-x-[2px] active:translate-y-[2px]"
      style={{
        fontFamily: "var(--font-caveat), cursive",
        borderRadius: "3px",
        cursor: disabilitato ? "default" : "pointer",
        transform: `rotate(${ruota}deg)`,
        ...stili[variante],
      }}
    >
      {children}
    </button>
  );
}

// ─── Selettore numerico +/- ────────────────────────────────────────────────────
function Selettore({
  valore,
  min,
  max,
  onChange,
}: {
  valore: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => onChange(Math.max(min, valore - 1))}
        disabled={valore <= min}
        className="w-9 h-9 text-xl font-bold flex items-center justify-center"
        style={{
          fontFamily: "var(--font-caveat), cursive",
          border: "2px solid #2d2d2d",
          borderRadius: "3px",
          boxShadow: valore > min ? "2px 2px 0 #2d2d2d" : "none",
          background: "#f5f0e8",
          color: valore > min ? "#2d2d2d" : "#bbb",
          cursor: valore > min ? "pointer" : "default",
        }}
      >
        −
      </button>
      <span
        className="text-3xl font-bold w-10 text-center"
        style={{ fontFamily: "var(--font-caveat), cursive", color: "#2d2d2d" }}
      >
        {valore}
      </span>
      <button
        onClick={() => onChange(Math.min(max, valore + 1))}
        disabled={valore >= max}
        className="w-9 h-9 text-xl font-bold flex items-center justify-center"
        style={{
          fontFamily: "var(--font-caveat), cursive",
          border: "2px solid #2d2d2d",
          borderRadius: "3px",
          boxShadow: valore < max ? "2px 2px 0 #2d2d2d" : "none",
          background: "#f5f0e8",
          color: valore < max ? "#2d2d2d" : "#bbb",
          cursor: valore < max ? "pointer" : "default",
        }}
      >
        +
      </button>
    </div>
  );
}

// ─── Schermata: Menu principale ───────────────────────────────────────────────
function SchermataMenu({ onSinglePlayer }: { onSinglePlayer: () => void }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 gap-12">
      <h1
        className="text-7xl sm:text-8xl font-bold text-[#2d2d2d] tracking-wide"
        style={{
          fontFamily: "var(--font-caveat), cursive",
          transform: "rotate(-1.5deg)",
        }}
      >
        L&apos;Impiccato
      </h1>

      <div className="flex flex-col gap-5 items-center">
        <p
          className="text-xl text-[#888] mb-2"
          style={{ fontFamily: "var(--font-caveat), cursive", transform: "rotate(0.3deg)" }}
        >
          scegli la modalità di gioco
        </p>

        {/* Giocatore singolo */}
        <div
          style={{
            border: "2.5px solid #2d2d2d",
            borderRadius: "4px",
            boxShadow: "5px 5px 0 #2d2d2d",
            background: "#f9f5ed",
            padding: "24px 36px",
            transform: "rotate(-0.5deg)",
            minWidth: "280px",
            textAlign: "center",
          }}
        >
          <p
            className="text-2xl font-bold text-[#2d2d2d] mb-4"
            style={{ fontFamily: "var(--font-caveat), cursive" }}
          >
            👤 Giocatore Singolo
          </p>
          <p
            className="text-base text-[#666] mb-5"
            style={{ fontFamily: "var(--font-caveat), cursive" }}
          >
            Indovina la parola da solo contro il tempo
          </p>
          <Bottone onClick={onSinglePlayer} ruota={-0.3}>
            Gioca
          </Bottone>
        </div>

        {/* Multigiocatore (non disponibile) */}
        <div
          style={{
            border: "2.5px dashed #bbb",
            borderRadius: "4px",
            background: "#f0ece4",
            padding: "24px 36px",
            transform: "rotate(0.6deg)",
            minWidth: "280px",
            textAlign: "center",
            opacity: 0.7,
          }}
        >
          <p
            className="text-2xl font-bold text-[#aaa] mb-4"
            style={{ fontFamily: "var(--font-caveat), cursive" }}
          >
            👥 Multigiocatore
          </p>
          <p
            className="text-base text-[#bbb] mb-5"
            style={{ fontFamily: "var(--font-caveat), cursive" }}
          >
            Sfida un amico nella stessa stanza
          </p>
          <div
            className="inline-block px-4 py-1 text-base font-bold"
            style={{
              fontFamily: "var(--font-caveat), cursive",
              border: "2px dashed #bbb",
              borderRadius: "3px",
              color: "#bbb",
              background: "#ece8e0",
            }}
          >
            Prossimamente...
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Schermata: Impostazioni single player ────────────────────────────────────
function SchermataImpostazioni({
  onIndietro,
  onInizia,
}: {
  onIndietro: () => void;
  onInizia: (imp: ImpostazioniGioco) => void;
}) {
  const [imp, setImp] = useState<ImpostazioniGioco>(IMPOSTAZIONI_DEFAULT);

  const aggiorna = (campo: keyof ImpostazioniGioco, valore: number) => {
    setImp((prev) => {
      const nuovo = { ...prev, [campo]: valore };
      // Mantieni la coerenza min/max lunghezza
      if (campo === "lunghezzaMin" && valore > nuovo.lunghezzaMax) {
        nuovo.lunghezzaMax = valore;
      }
      if (campo === "lunghezzaMax" && valore < nuovo.lunghezzaMin) {
        nuovo.lunghezzaMin = valore;
      }
      return nuovo;
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 gap-8">
      <h1
        className="text-5xl sm:text-6xl font-bold text-[#2d2d2d]"
        style={{
          fontFamily: "var(--font-caveat), cursive",
          transform: "rotate(-1deg)",
        }}
      >
        L&apos;Impiccato
      </h1>

      <div
        style={{
          border: "2.5px solid #2d2d2d",
          borderRadius: "4px",
          boxShadow: "5px 5px 0 #2d2d2d",
          background: "#f9f5ed",
          padding: "28px 36px",
          transform: "rotate(-0.3deg)",
          width: "100%",
          maxWidth: "420px",
        }}
      >
        <h2
          className="text-3xl font-bold text-[#2d2d2d] mb-6 text-center"
          style={{ fontFamily: "var(--font-caveat), cursive" }}
        >
          Impostazioni partita
        </h2>

        <div className="flex flex-col gap-6">
          {/* Errori massimi */}
          <div className="flex flex-col gap-2">
            <label
              className="text-xl font-bold text-[#2d2d2d]"
              style={{ fontFamily: "var(--font-caveat), cursive" }}
            >
              Errori massimi
            </label>
            <p
              className="text-sm text-[#888]"
              style={{ fontFamily: "var(--font-caveat), cursive" }}
            >
              quante lettere sbagliate prima di perdere
            </p>
            <Selettore
              valore={imp.erroriMax}
              min={1}
              max={10}
              onChange={(v) => aggiorna("erroriMax", v)}
            />
          </div>

          {/* Separatore */}
          <div style={{ borderTop: "1.5px dashed #ccc8be" }} />

          {/* Lunghezza minima */}
          <div className="flex flex-col gap-2">
            <label
              className="text-xl font-bold text-[#2d2d2d]"
              style={{ fontFamily: "var(--font-caveat), cursive" }}
            >
              Lunghezza minima parola
            </label>
            <Selettore
              valore={imp.lunghezzaMin}
              min={3}
              max={12}
              onChange={(v) => aggiorna("lunghezzaMin", v)}
            />
          </div>

          {/* Lunghezza massima */}
          <div className="flex flex-col gap-2">
            <label
              className="text-xl font-bold text-[#2d2d2d]"
              style={{ fontFamily: "var(--font-caveat), cursive" }}
            >
              Lunghezza massima parola
            </label>
            <Selettore
              valore={imp.lunghezzaMax}
              min={imp.lunghezzaMin}
              max={12}
              onChange={(v) => aggiorna("lunghezzaMax", v)}
            />
          </div>
        </div>

        {/* Riepilogo */}
        <div
          className="mt-6 p-3 text-base text-[#555] text-center"
          style={{
            fontFamily: "var(--font-caveat), cursive",
            border: "1.5px dashed #ccc8be",
            borderRadius: "3px",
            background: "#f0ece4",
          }}
        >
          parole da {imp.lunghezzaMin} a {imp.lunghezzaMax} lettere · max {imp.erroriMax} error{imp.erroriMax !== 1 ? "i" : "e"}
        </div>
      </div>

      <div className="flex gap-4 items-center">
        <Bottone onClick={onIndietro} variante="piccolo" ruota={0.4}>
          ← Indietro
        </Bottone>
        <Bottone onClick={() => onInizia(imp)} ruota={-0.5}>
          Inizia!
        </Bottone>
      </div>
    </div>
  );
}

// ─── SVG Impiccato ────────────────────────────────────────────────────────────
// Lo stadio (0-6) viene calcolato proporzionalmente agli errori massimi,
// così il disegno è sempre completo quando si perde, indipendentemente da erroriMax.
function calcolaStadio(errori: number, erroriMax: number): number {
  if (errori === 0) return 0;
  if (errori >= erroriMax) return 6;
  return Math.floor((errori / erroriMax) * 6);
}

function HangmanSVG({ errori, erroriMax }: { errori: number; erroriMax: number }) {
  const stadio = calcolaStadio(errori, erroriMax);
  return (
    <svg viewBox="0 0 280 350" className="w-full" aria-label={`Disegno con ${errori} errore${errori !== 1 ? "i" : ""}`}>
      {stadio >= 1 && <path d="M 18 332 C 75 327 175 330 262 333" stroke="#2d2d2d" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
      {stadio >= 2 && <path d="M 76 332 C 71 252 73 148 70 28" stroke="#2d2d2d" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
      {stadio >= 3 && <path d="M 70 30 C 112 25 158 28 198 30" stroke="#2d2d2d" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
      {stadio >= 4 && <path d="M 196 30 C 199 44 194 57 196 73" stroke="#2d2d2d" strokeWidth="3" fill="none" strokeLinecap="round" />}
      {stadio >= 5 && (
        <>
          <path d="M 196 73 C 226 71 228 123 196 124 C 164 123 163 71 196 73" stroke="#2d2d2d" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 185 95 L 190 100 M 190 95 L 185 100" stroke="#2d2d2d" strokeWidth="2" strokeLinecap="round" />
          <path d="M 202 95 L 207 100 M 207 95 L 202 100" stroke="#2d2d2d" strokeWidth="2" strokeLinecap="round" />
          <path d="M 185 113 C 190 108 202 108 207 113" stroke="#2d2d2d" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}
      {stadio >= 6 && (
        <>
          <path d="M 196 124 C 193 153 197 172 195 202" stroke="#2d2d2d" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M 194 146 C 178 154 164 160 150 155" stroke="#2d2d2d" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M 196 146 C 212 154 226 160 240 155" stroke="#2d2d2d" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M 195 202 C 183 218 172 234 162 254" stroke="#2d2d2d" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M 195 202 C 207 218 218 234 228 254" stroke="#2d2d2d" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}
      {stadio === 0 && <path d="M 18 332 C 75 327 175 330 262 333" stroke="#e0d8cc" strokeWidth="2" fill="none" strokeLinecap="round" strokeDasharray="6 4" />}
    </svg>
  );
}

// ─── Visualizzazione parola ───────────────────────────────────────────────────
function VisualizzaParola({ parola, lettereIndovinate, finePartita }: { parola: string; lettereIndovinate: Set<string>; finePartita: boolean }) {
  return (
    <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
      {[...parola].map((lettera, i) => {
        const rivelata = lettereIndovinate.has(lettera) || finePartita;
        return (
          <div key={i} className="flex flex-col items-center gap-1">
            <span
              className="text-3xl sm:text-4xl font-bold leading-none min-w-[1.5rem] text-center"
              style={{
                color: rivelata && !lettereIndovinate.has(lettera) ? "#c0392b" : "#2d2d2d",
                fontFamily: "var(--font-caveat), cursive",
              }}
            >
              {rivelata ? lettera : "\u00A0"}
            </span>
            <div className="h-[3px] w-8 sm:w-9 rounded-full" style={{ background: "#2d2d2d", boxShadow: "1px 1px 0 rgba(0,0,0,0.15)" }} />
          </div>
        );
      })}
    </div>
  );
}

// ─── Tastiera ─────────────────────────────────────────────────────────────────
function Tastiera({ parola, lettereIndovinate, finePartita, bloccato, onIndovina }: { parola: string; lettereIndovinate: Set<string>; finePartita: boolean; bloccato: boolean; onIndovina: (l: string) => void }) {
  return (
    <div className="flex flex-col items-center gap-2">
      {RIGHE_TASTIERA.map((riga, ri) => (
        <div key={ri} className="flex gap-1.5 sm:gap-2">
          {riga.map((lettera) => {
            const indovinata = lettereIndovinate.has(lettera);
            const corretta = indovinata && parola.includes(lettera);
            const sbagliata = indovinata && !parola.includes(lettera);
            const disabilitato = indovinata || finePartita || bloccato;
            return (
              <button
                key={lettera}
                onClick={() => onIndovina(lettera)}
                disabled={disabilitato}
                aria-label={`Indovina la lettera ${lettera}`}
                aria-pressed={indovinata}
                className="relative w-8 h-10 sm:w-9 sm:h-11 text-base sm:text-lg font-bold select-none transition-all active:translate-y-[1px] active:translate-x-[1px]"
                style={{
                  fontFamily: "var(--font-caveat), cursive",
                  border: "2px solid",
                  borderColor: sbagliata ? "#b05050" : corretta ? "#4a8c5c" : "#2d2d2d",
                  borderRadius: "3px",
                  background: sbagliata ? "#f0dede" : corretta ? "#ddf0e4" : bloccato && !indovinata ? "#eae5d8" : "#f5f0e8",
                  color: sbagliata ? "#8c4040" : corretta ? "#2e6644" : "#2d2d2d",
                  boxShadow: indovinata || bloccato ? "none" : "2px 2px 0 #2d2d2d",
                  cursor: disabilitato ? "default" : "pointer",
                  opacity: indovinata ? 0.55 : bloccato ? 0.7 : 1,
                  transform: indovinata ? "none" : `rotate(${((lettera.charCodeAt(0) % 7) - 3) * 0.3}deg)`,
                }}
              >
                {lettera}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ─── Schermata: Gioco ─────────────────────────────────────────────────────────
function SchermataGioco({
  impostazioni,
  onTornaMenu,
}: {
  impostazioni: ImpostazioniGioco;
  onTornaMenu: () => void;
}) {
  const [parola, setParola] = useState<string>("");
  const [lettereIndovinate, setLettereIndovinate] = useState<Set<string>>(new Set());
  const [caricamento, setCaricamento] = useState<boolean>(false);
  const [erroreAPI, setErroreAPI] = useState<boolean>(false);

  const errori = parola ? [...lettereIndovinate].filter((l) => !parola.includes(l)).length : 0;
  const haVinto = parola.length > 0 && [...parola].every((l) => lettereIndovinate.has(l));
  const haPerso = errori >= impostazioni.erroriMax;
  const finePartita = haVinto || haPerso;
  const lettereErrate = parola ? [...lettereIndovinate].filter((l) => !parola.includes(l)) : [];

  const nuovaPartita = useCallback(async () => {
    setCaricamento(true);
    setErroreAPI(false);
    setLettereIndovinate(new Set());
    try {
      const nuovaParola = await fetchParola(impostazioni.lunghezzaMin, impostazioni.lunghezzaMax);
      setParola(nuovaParola);
    } catch {
      setErroreAPI(true);
    } finally {
      setCaricamento(false);
    }
  }, [impostazioni]);

  useEffect(() => {
    nuovaPartita();
  }, [nuovaPartita]);

  const [bloccato, setBloccato] = useState(false);

  const gestisciIndovina = useCallback(
    (lettera: string) => {
      if (finePartita || lettereIndovinate.has(lettera) || bloccato) return;
      if (parola.includes(lettera)) {
        new Audio("/sfx/confirm-tap-394001.mp3").play().catch(() => {});
      }
      setLettereIndovinate((prev) => new Set([...prev, lettera]));
      setBloccato(true);
      setTimeout(() => setBloccato(false), 500);
    },
    [finePartita, lettereIndovinate, bloccato, parola]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const lettera = e.key.toUpperCase();
      if (/^[A-Z]$/.test(lettera)) gestisciIndovina(lettera);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [gestisciIndovina]);

  if (caricamento) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-3xl text-[#2d2d2d]" style={{ fontFamily: "var(--font-caveat), cursive" }}>
          Caricamento parola...
        </p>
      </div>
    );
  }

  if (erroreAPI || !parola) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-2xl text-[#c0392b]" style={{ fontFamily: "var(--font-caveat), cursive" }}>
          Errore nel caricare la parola.
        </p>
        <div className="flex gap-3">
          <Bottone onClick={onTornaMenu} variante="piccolo">← Menu</Bottone>
          <Bottone onClick={nuovaPartita} variante="piccolo">Riprova</Bottone>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-6 sm:py-10" style={{ fontFamily: "var(--font-caveat), cursive" }}>
      {/* Titolo + torna al menu */}
      <div className="w-full max-w-2xl flex items-center justify-between mb-6">
        <button
          onClick={onTornaMenu}
          className="text-base text-[#888] hover:text-[#2d2d2d] transition-colors"
          style={{ fontFamily: "var(--font-caveat), cursive" }}
        >
          ← Menu
        </button>
        <h1
          className="text-5xl sm:text-6xl font-bold text-[#2d2d2d] tracking-wide"
          style={{ transform: "rotate(-1.5deg)" }}
        >
          L&apos;Impiccato
        </h1>
        <span className="text-sm text-[#aaa] text-right" style={{ maxWidth: "70px" }}>
          max {impostazioni.erroriMax} err.
        </span>
      </div>

      {/* Layout principale */}
      <div className="w-full max-w-2xl flex flex-col md:flex-row gap-6 items-center md:items-start">
        {/* Pannello SVG */}
        <div
          className="w-full max-w-[280px] flex-shrink-0"
          style={{
            border: "2px solid #2d2d2d",
            borderRadius: "4px",
            boxShadow: "4px 4px 0 #2d2d2d",
            background: "#f9f5ed",
            padding: "8px",
            transform: "rotate(-0.5deg)",
          }}
        >
          <HangmanSVG errori={errori} erroriMax={impostazioni.erroriMax} />
        </div>

        {/* Pannello destro */}
        <div className="flex-1 w-full flex flex-col gap-5">
          {/* Contatore errori */}
          <div className="flex items-center gap-3">
            <span className="text-xl text-[#2d2d2d]">Errori:</span>
            <div className="flex gap-1">
              {Array.from({ length: impostazioni.erroriMax }).map((_, i) => (
                <div
                  key={i}
                  className="w-5 h-5 rounded-sm border-2 border-[#2d2d2d] flex items-center justify-center text-xs font-bold"
                  style={{
                    background: i < errori ? "#e8c5c5" : "#f5f0e8",
                    color: i < errori ? "#8c3030" : "transparent",
                    boxShadow: i >= errori ? "1px 1px 0 #2d2d2d" : "none",
                  }}
                >
                  ✕
                </div>
              ))}
            </div>
          </div>

          {/* Lettere sbagliate */}
          {lettereErrate.length > 0 && (
            <div className="flex flex-wrap gap-1 items-center">
              <span className="text-base text-[#8c4040] mr-1">sbagliate:</span>
              {lettereErrate.map((l) => (
                <span key={l} className="text-xl font-bold text-[#8c4040] line-through">{l}</span>
              ))}
            </div>
          )}

          {/* Parola */}
          <div className="mt-2">
            <VisualizzaParola parola={parola} lettereIndovinate={lettereIndovinate} finePartita={finePartita} />
          </div>

          {/* Lunghezza parola */}
          <p className="text-base text-[#888] mt-1 text-center" style={{ transform: "rotate(0.3deg)" }}>
            {parola.length} letter{parola.length !== 1 ? "e" : "a"}
          </p>

          {/* Banner fine partita */}
          {finePartita && (
            <div
              className="mt-2 p-4"
              style={{
                border: "2.5px solid #2d2d2d",
                borderRadius: "3px",
                boxShadow: "5px 5px 0 #2d2d2d",
                background: haVinto ? "#e4f2e8" : "#f2e4e4",
                transform: `rotate(${haVinto ? "-1" : "0.8"}deg)`,
              }}
            >
              <p className="text-3xl font-bold text-[#2d2d2d] mb-1">
                {haVinto ? "Bravo! Ce l'hai fatta! 🎉" : "Hai perso! 💀"}
              </p>
              {haPerso && (
                <p className="text-xl text-[#2d2d2d] mb-3">
                  La parola era: <strong className="tracking-widest">{parola}</strong>
                </p>
              )}
              {haVinto && (
                <p className="text-lg text-[#3a6644] mb-3">
                  Solo {errori} error{errori !== 1 ? "i" : "e"}!
                </p>
              )}
              <div className="flex gap-3 flex-wrap">
                <Bottone onClick={nuovaPartita} ruota={-0.5}>Gioca ancora</Bottone>
                <Bottone onClick={onTornaMenu} variante="piccolo" ruota={0.3}>← Menu</Bottone>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tastiera */}
      <div className="mt-8 w-full flex flex-col items-center">
        <Tastiera parola={parola} lettereIndovinate={lettereIndovinate} finePartita={finePartita} bloccato={bloccato} onIndovina={gestisciIndovina} />
      </div>

      {/* Nuova partita durante il gioco */}
      {!finePartita && (
        <button
          onClick={nuovaPartita}
          className="mt-8 px-6 py-2 text-lg font-bold text-[#2d2d2d] transition-transform active:translate-x-[2px] active:translate-y-[2px]"
          style={{
            fontFamily: "var(--font-caveat), cursive",
            border: "2px solid #2d2d2d",
            borderRadius: "3px",
            boxShadow: "3px 3px 0 #2d2d2d",
            background: "#f5f0e8",
            cursor: "pointer",
            transform: "rotate(0.4deg)",
          }}
        >
          Nuova partita
        </button>
      )}

      <p className="mt-6 text-sm text-[#aaa]" style={{ transform: "rotate(-0.3deg)" }}>
        puoi anche usare la tastiera del computer
      </p>
    </div>
  );
}

// ─── Componente principale (orchestratore) ────────────────────────────────────
export default function HangmanGame() {
  const [schermata, setSchermata] = useState<Schermata>("menu");
  const [impostazioni, setImpostazioni] = useState<ImpostazioniGioco>(IMPOSTAZIONI_DEFAULT);

  const onSinglePlayer = () => setSchermata("impostazioni");
  const onIndietro = () => setSchermata("menu");
  const onInizia = (imp: ImpostazioniGioco) => {
    setImpostazioni(imp);
    setSchermata("gioco");
  };
  const onTornaMenu = () => setSchermata("menu");

  if (schermata === "menu") return <SchermataMenu onSinglePlayer={onSinglePlayer} />;
  if (schermata === "impostazioni") return <SchermataImpostazioni onIndietro={onIndietro} onInizia={onInizia} />;
  return <SchermataGioco impostazioni={impostazioni} onTornaMenu={onTornaMenu} />;
}
