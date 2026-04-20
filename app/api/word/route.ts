import { readFileSync } from "fs";
import { join } from "path";

// Rimuove gli accenti e normalizza in maiuscolo con solo lettere A-Z
function normalizza(parola: string): string {
  return parola
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");
}

// Carica e filtra il dizionario una volta sola (cached a livello di modulo)
let paroleCache: string[] | null = null;

function getParole(): string[] {
  if (!paroleCache) {
    const percorso = join(
      process.cwd(),
      "parolegiocoimpiccatomodalitasolitario.txt"
    );
    const contenuto = readFileSync(percorso, "utf-8");
    paroleCache = contenuto
      .split("\n")
      .map((riga) => normalizza(riga.trim()))
      .filter((p) => p.length >= 4 && p.length <= 12);
  }
  return paroleCache;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const min = Math.max(3, parseInt(searchParams.get("min") ?? "4", 10));
  const max = Math.min(12, parseInt(searchParams.get("max") ?? "12", 10));

  const tutteLeParole = getParole();
  const filtrate = tutteLeParole.filter(
    (p) => p.length >= min && p.length <= max
  );
  const lista = filtrate.length > 0 ? filtrate : tutteLeParole;
  const parola = lista[Math.floor(Math.random() * lista.length)];
  return Response.json({ parola });
}
