// Valida el marketplace, el plugin y la skill. El mismo control corre en local y
// en GitHub Actions, sin dependencias.
//
//   node scripts/validar.mjs               compara la versión contra origin/main
//   node scripts/validar.mjs --base REF    compara contra otra referencia
//
// Sale con 1 si encuentra algo, y lista todo lo que encontró.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EN_CI = Boolean(process.env.CI);

const MARKETPLACE = ".claude-plugin/marketplace.json";
const SINCRONIA = "sincronia.json";
const NOMBRE_MARKETPLACE = "razorback-public";
const DESCRIPCION_MAX = 1024;

const errores = [];
const avisos = [];
const falla = (donde, que) => errores.push(`${donde}: ${que}`);

const ruta = (relativa) => join(RAIZ, relativa);
const leer = (relativa) => readFileSync(ruta(relativa), "utf8").replace(/^\uFEFF/, "");

function git(...args) {
  const r = spawnSync("git", args, { cwd: RAIZ, encoding: "utf8" });
  return r.status === 0 ? r.stdout : null;
}

function leerJson(relativa) {
  if (!existsSync(ruta(relativa))) {
    falla(relativa, "no existe");
    return null;
  }
  try {
    return JSON.parse(leer(relativa));
  } catch (e) {
    falla(relativa, `no es un JSON válido (${e.message})`);
    return null;
  }
}

// Los archivos del repo, también los nuevos que todavía no se sumaron a git.
function archivosDelRepo() {
  const salida = git("ls-files", "-z", "--cached", "--others", "--exclude-standard");
  if (salida === null) {
    falla("git", "no se pudo listar los archivos del repositorio");
    return [];
  }
  return [...new Set(salida.split("\0").filter(Boolean))].filter((a) => existsSync(ruta(a)));
}

// ---------------------------------------------------------------- manifiestos

const SEMVER = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;

function compararVersiones(a, b) {
  const [, ...x] = a.match(SEMVER);
  const [, ...y] = b.match(SEMVER);
  for (let i = 0; i < 3; i++) {
    if (x[i] !== y[i]) return Number(x[i]) - Number(y[i]);
  }
  if (x[3] === y[3]) return 0;
  if (!x[3]) return 1; // 1.0.0 va después de 1.0.0-beta
  if (!y[3]) return -1;
  return x[3].localeCompare(y[3], "en", { numeric: true });
}

function validarMarketplace() {
  const m = leerJson(MARKETPLACE);
  if (!m) return [];
  if (m.name !== NOMBRE_MARKETPLACE) {
    falla(MARKETPLACE, `name es «${m.name}» y tiene que ser «${NOMBRE_MARKETPLACE}»: cambiarlo obliga a reinstalar`);
  }
  if (!Array.isArray(m.plugins) || m.plugins.length === 0) {
    falla(MARKETPLACE, "no tiene plugins");
    return [];
  }
  const carpetas = [];
  for (const p of m.plugins) {
    if (typeof p.source !== "string" || !p.source.startsWith("./") || p.source.includes("..")) {
      falla(MARKETPLACE, `source de «${p.name}» tiene que ser una ruta relativa que empiece con ./`);
      continue;
    }
    if (p.version) falla(MARKETPLACE, `«${p.name}» tiene version: va solo en el plugin.json`);
    carpetas.push({ nombre: p.name, carpeta: p.source.slice(2).replace(/\/$/, "") });
  }
  return carpetas;
}

function validarPlugin({ nombre, carpeta }) {
  const manifiesto = `${carpeta}/.claude-plugin/plugin.json`;
  const p = leerJson(manifiesto);
  if (!p) return;
  if (p.name !== nombre) falla(manifiesto, `name es «${p.name}» y el marketplace dice «${nombre}»`);
  if (!SEMVER.test(p.version ?? "")) falla(manifiesto, `version «${p.version}» no es SemVer`);
  for (const campo of ["description", "author"]) {
    if (!p[campo]) falla(manifiesto, `falta ${campo}`);
  }
  if (p.icon && !existsSync(ruta(join(carpeta, p.icon)))) falla(manifiesto, `no existe el icono ${p.icon}`);
  if (p.mcpServers) falla(manifiesto, "declara un servidor MCP: va en el .mcp.json");
  if (existsSync(ruta(join(carpeta, "bin")))) falla(`${carpeta}/bin`, "no puede estar en el plugin");
  validarConector(carpeta);
}

// El conector lleva solo la dirección: el archivo lo recibe cualquiera que instala el plugin.
function validarConector(carpeta) {
  const archivo = `${carpeta}/.mcp.json`;
  const servidores = Object.entries(leerJson(archivo)?.mcpServers ?? {});
  if (servidores.length !== 1) {
    if (existsSync(ruta(archivo))) falla(archivo, `tiene que declarar un solo servidor y declara ${servidores.length}`);
    return;
  }
  const [[nombre, servidor]] = servidores;
  for (const campo of Object.keys(servidor)) {
    if (!["type", "url"].includes(campo)) falla(archivo, `«${nombre}» tiene ${campo}: lleva solo type y url`);
  }
  if (servidor.type !== "http") falla(archivo, `type de «${nombre}» tiene que ser http`);
  if (!/^https:\/\/[\w.-]+\/[\w/-]+$/.test(servidor.url ?? "")) {
    falla(archivo, `url de «${nombre}» tiene que ser https, sin usuario ni parámetros`);
  } else if (!leer("README.md").split(/\s+/).includes(servidor.url)) {
    falla("README.md", `no dice la dirección del conector, ${servidor.url}`);
  }
}

// ---------------------------------------------------------------------- skills

function leerSkill(archivo) {
  const partes = leer(archivo).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!partes) {
    falla(archivo, "no tiene la cabecera entre ---");
    return null;
  }
  const cabecera = {};
  for (const linea of partes[1].split(/\r?\n/)) {
    const campo = linea.match(/^([A-Za-z_-]+): (.+)$/);
    if (!campo) {
      falla(archivo, `cabecera: cada campo va en una sola línea, «campo: valor» («${linea.slice(0, 40)}»)`);
      continue;
    }
    cabecera[campo[1]] = campo[2].trim();
  }
  return { cabecera, cuerpo: partes[2] };
}

function validarSkills({ carpeta }, sincronia) {
  const base = `${carpeta}/skills`;
  if (!existsSync(ruta(base))) {
    falla(base, "el plugin no tiene skills");
    return;
  }
  const nombradas = new Set();
  for (const entrada of readdirSync(ruta(base), { withFileTypes: true })) {
    if (!entrada.isDirectory()) continue;
    const archivo = `${base}/${entrada.name}/SKILL.md`;
    if (!existsSync(ruta(archivo))) {
      falla(archivo, "no existe");
      continue;
    }
    const skill = leerSkill(archivo);
    if (!skill) continue;

    const { cabecera, cuerpo } = skill;
    if (cabecera.name !== entrada.name) {
      falla(archivo, `name es «${cabecera.name}» y la carpeta se llama «${entrada.name}»`);
    }
    if (!cabecera.description) falla(archivo, "falta description");
    const largo = (cabecera.description ?? "").length;
    if (largo > DESCRIPCION_MAX) falla(archivo, `description tiene ${largo} caracteres y entran ${DESCRIPCION_MAX}`);
    if (/: |\s#/.test(cabecera.description ?? "") && !/^(["']).*\1$/.test(cabecera.description)) {
      falla(archivo, "description tiene «: » o « #» sin comillas: no es YAML válido");
    }
    for (const campo of Object.keys(cabecera)) {
      if (!["name", "description"].includes(campo)) falla(archivo, `la cabecera lleva solo name y description, y tiene ${campo}`);
    }

    for (const [h] of `${cabecera.description ?? ""}\n${cuerpo}`.matchAll(/\bdirector_[a-z]+(?:_[a-z]+)*/g)) nombradas.add(h);
    if (/\bmcp__/.test(cuerpo)) falla(archivo, "nombra una herramienta con el prefijo de un cliente (mcp__)");

    if (sincronia) {
      const mayor = String(sincronia.contrato_mcp).split(".")[0];
      for (const [, dicho] of cuerpo.matchAll(/\bcontrato\W{1,3}(\d+)/g)) {
        if (dicho !== mayor) falla(archivo, `pide la guía con contrato ${dicho} y ${SINCRONIA} dice ${sincronia.contrato_mcp}`);
      }
    }
  }
  if (!sincronia) return;
  const declaradas = new Set(sincronia.herramientas);
  for (const h of nombradas) if (!declaradas.has(h)) falla(SINCRONIA, `la skill nombra ${h} y no está en herramientas`);
  for (const h of declaradas) if (!nombradas.has(h)) falla(SINCRONIA, `herramientas tiene ${h} y la skill no la nombra`);
}

function validarSincronia() {
  const s = leerJson(SINCRONIA);
  if (!s) return null;
  let bien = true;
  const mal = (que) => {
    falla(SINCRONIA, que);
    bien = false;
  };
  if (!/^\d+\.\d+$/.test(s.contrato_mcp ?? "")) mal("contrato_mcp va como «1.0»");
  if (!Array.isArray(s.herramientas) || s.herramientas.some((h) => typeof h !== "string")) mal("herramientas es una lista de nombres");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.verificado_en ?? "") || Number.isNaN(Date.parse(s.verificado_en))) mal("verificado_en va como AAAA-MM-DD");
  for (const campo of Object.keys(s)) {
    if (!["contrato_mcp", "herramientas", "verificado_en"].includes(campo)) mal(`tiene un campo de más: ${campo}`);
  }
  return bien ? s : null;
}

// --------------------------------------------------------------------- versión

// Si cambió algo del plugin respecto de la base, la versión tiene que ser mayor.
function validarVersion({ nombre, carpeta }, pedida) {
  const base = pedida ?? "origin/main";
  if (git("rev-parse", "--verify", "--quiet", `${base}^{commit}`) === null) {
    const que = `no está la referencia ${base}: no se pudo comparar la versión de ${nombre}`;
    if (EN_CI || pedida) falla("version", que);
    else avisos.push(que);
    return;
  }
  // En una rama se compara contra el punto en que salió de la base.
  const comun = git("merge-base", base, "HEAD")?.trim() || base;
  const cambiados = (git("diff", "--name-only", comun, "--", carpeta) ?? "").split("\n").filter(Boolean);
  const nuevos = (git("ls-files", "--others", "--exclude-standard", "--", carpeta) ?? "").split("\n").filter(Boolean);
  if (cambiados.length + nuevos.length === 0) return;

  // La versión se compara contra la punta de la base: otra rama pudo haberla subido.
  const manifiesto = `${carpeta}/.claude-plugin/plugin.json`;
  const anterior = git("show", `${base}:${manifiesto}`);
  if (anterior === null) return; // el plugin es nuevo
  let antes, ahora;
  try {
    antes = JSON.parse(anterior).version;
    ahora = JSON.parse(leer(manifiesto)).version;
  } catch {
    return; // el JSON roto ya se informó
  }
  if (!SEMVER.test(antes ?? "") || !SEMVER.test(ahora ?? "")) return;
  if (compararVersiones(ahora, antes) <= 0) {
    falla(manifiesto, `cambió ${[...cambiados, ...nuevos][0]} y la versión sigue en ${ahora} (en ${base} es ${antes}): hay que subirla`);
  }
}

// -------------------------------------------------------- nada interno ni secreto

const PROHIBIDO = [
  ["una clave del plan", /\b(?:F\d{2}(?:-P\d{2,}(?:\.[a-z])?)?|(?:D|PG|H)-\d{2,})\b/g],
  ["un correo", /\b(?!git@)[\w.+-]+@(?!(?:[\w-]+\.)*example\.(?:com|org)\b)[\w-]+(?:\.[\w-]+)*\.[A-Za-z]{2,}\b/g],
  ["una ruta de disco", /\b[A-Za-z]:[\\/](?![\\/])[\w.-]+|(?<![\w.:/])\/(?:home|Users|mnt|root)\/[\w.-]+/g],
  ["una dirección interna", /\b(?:10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})\b/g],
  ["un token de GitHub", /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})/g],
  ["una clave de API", /\b(?:sk-[A-Za-z0-9_-]{20,}|xox[abprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})/g],
  ["un JWT", /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}/g],
  ["una clave privada", /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
];

function validarPublico(archivos) {
  for (const archivo of archivos) {
    const datos = readFileSync(ruta(archivo));
    if (datos.includes(0)) continue; // binario
    datos.toString("utf8").split(/\r?\n/).forEach((linea, i) => {
      for (const [que, patron] of PROHIBIDO) {
        for (const [hallado] of linea.matchAll(patron)) {
          // De un secreto se muestra apenas el comienzo: este texto queda en el log.
          const muestra = /token|API|JWT|privada/.test(que) ? `${hallado.slice(0, 6)}…` : hallado;
          falla(`${archivo}:${i + 1}`, `tiene ${que} (${muestra}), y el repositorio es público`);
        }
      }
    });
  }
}

// -------------------------------------------------------- claude plugin validate

function validarConClaude(plugins) {
  const correr = (...args) => spawnSync(["claude", ...args].join(" "), { cwd: RAIZ, encoding: "utf8", shell: true });
  if (correr("--version").status !== 0) {
    const que = "no está el comando claude: no se corrió claude plugin validate";
    if (EN_CI) falla("claude", que);
    else avisos.push(que);
    return;
  }
  for (const donde of [".", ...plugins.map((p) => `./${p.carpeta}`)]) {
    const r = correr("plugin", "validate", "--strict", donde);
    if (r.status !== 0) falla(`claude plugin validate ${donde}`, `${r.stdout}${r.stderr}`.trim());
  }
}

// ------------------------------------------------------------------------ correr

const args = process.argv.slice(2);
const iBase = args.indexOf("--base");
const base = iBase >= 0 ? args[iBase + 1] : undefined;
if ((iBase >= 0 && !base) || args.length !== (iBase >= 0 ? 2 : 0)) {
  console.error("uso: node scripts/validar.mjs [--base REF]");
  process.exit(2);
}

const archivos = archivosDelRepo();
const propios = [MARKETPLACE, SINCRONIA];
for (const archivo of archivos) {
  if (archivo.endsWith(".json") && !propios.includes(archivo) && !/(?:plugin|\.mcp)\.json$/.test(archivo)) leerJson(archivo);
}

const sincronia = validarSincronia();
const plugins = validarMarketplace();
for (const plugin of plugins) {
  validarPlugin(plugin);
  validarSkills(plugin, sincronia);
  validarVersion(plugin, base);
}
validarPublico(archivos);
validarConClaude(plugins);

for (const aviso of avisos) console.log(`aviso  ${aviso}`);
for (const error of errores) console.error(`falla  ${error}`);
if (errores.length) {
  console.error(`\n${errores.length} ${errores.length === 1 ? "falla" : "fallas"}`);
  process.exit(1);
}
console.log(`bien: ${plugins.length} plugin, ${archivos.length} archivos revisados`);
