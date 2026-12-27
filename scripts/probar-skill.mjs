// Corre los casos de prueba de la skill con un servidor simulado.
//
//   node scripts/probar-skill.mjs                        todos los casos, una vez cada uno
//   node scripts/probar-skill.mjs --runs 3               tres veces cada uno
//   node scripts/probar-skill.mjs --case sin-conector    uno solo
//
// Lo que sigue al nombre del script pasa tal cual a `claude plugin eval`. Usa tu
// cuenta de Claude y consume tokens.
//
// Claude solo simula los servidores que declara el plugin, y este no declara
// ninguno. Por eso las pruebas corren sobre una copia temporal, que suma el
// servidor y los casos; lo que se publica en plugins/ no cambia.

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CASOS = join(RAIZ, "pruebas", "casos");
const SERVIDOR = join(RAIZ, "pruebas", "servidor");

// Una línea por caso, y abajo qué control no pasó en cada corrida.
function contar({ cases = [], partial, partialReason, costUsd }) {
  console.log("");
  for (const caso of cases) {
    const corridas = caso.arms.with;
    // Una corrida cortada puede sumar puntos: los controles de «no hizo tal cosa» pasan igual.
    const bien = corridas.filter((c) => c.score === 1 && !c.error && !c.aborted).length;
    console.log(`${bien === corridas.length ? "bien " : "falla"}  ${caso.name}  ${bien}/${corridas.length}`);
    for (const c of corridas) {
      if (c.error || c.aborted) console.log(`       ${c.error ?? `cortada en ${c.aborted.tool}: ${c.aborted.reason}`}`);
      else for (const g of c.graders) if (!g.passed) console.log(`       ${g.name}`);
    }
  }
  if (cases.length === 0) {
    console.error("no corrió ningún caso");
    estado = 1;
  }
  if (partialReason === "auth_failed") {
    console.error("\nclaude no tiene una sesión iniciada en esta terminal: corré claude auth login y probá de nuevo");
  } else if (partial) {
    console.error(`\nla corrida quedó a medias: ${partialReason}`);
  }
  console.log(`\n${cases.length} casos, USD ${(costUsd ?? 0).toFixed(2)} a precio de lista. Detalle en pruebas/resultados/ultimo.json`);
}

const copia = mkdtempSync(join(tmpdir(), "razorback-director-pruebas-"));
let estado = 1;
try {
  cpSync(join(RAIZ, "plugins", "razorback-director"), copia, { recursive: true });
  writeFileSync(
    join(copia, ".mcp.json"),
    JSON.stringify({ mcpServers: { razorback: { command: "node", args: ["--version"] } } }),
  );
  for (const caso of readdirSync(CASOS)) {
    const destino = join(copia, "evals", caso);
    const propios = join(CASOS, caso, "mocks");
    cpSync(join(CASOS, caso), destino, { recursive: true, filter: (de) => !de.startsWith(propios) });
    // Sin carpeta mocks, el caso corre como si el conector no estuviera.
    if (!existsSync(propios)) continue;
    cpSync(SERVIDOR, join(destino, "mocks", "razorback"), { recursive: true });
    cpSync(propios, join(destino, "mocks", "razorback"), { recursive: true, filter: (de) => !de.endsWith(".gitkeep") });
  }

  const resultado = join(RAIZ, "pruebas", "resultados", "ultimo.json");
  rmSync(resultado, { force: true });
  mkdirSync(dirname(resultado), { recursive: true });
  const pedidos = process.argv.slice(2);
  const args = ["plugin", "eval", copia, "--trust-plugin", "--no-publish", "--ablation", "none"];
  args.push("--json", resultado, "--report", resultado.replace(/json$/, "html"));
  if (!pedidos.includes("--runs")) args.push("--runs", "1");
  // En Windows claude es un .cmd y necesita la shell, que recibe una sola cadena.
  const orden = ["claude", ...args, ...pedidos].map((a) => (/[\s"*]/.test(a) ? JSON.stringify(a) : a)).join(" ");
  const r = spawnSync(orden, { cwd: RAIZ, stdio: ["inherit", "ignore", "inherit"], shell: true });
  estado = r.status ?? 1;
  if (existsSync(resultado)) contar(JSON.parse(readFileSync(resultado, "utf8")));
  else console.error("claude plugin eval no dejó ningún resultado");
} finally {
  rmSync(copia, { recursive: true, force: true });
}
process.exit(estado);
