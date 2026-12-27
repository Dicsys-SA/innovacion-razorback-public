<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/razorback-oscuro.svg">
    <img src="assets/razorback-claro.svg" alt="Razorback Innovación" width="420">
  </picture>
</p>

# razorback-director: el plan en Claude y ChatGPT

Plugin de [razorback](https://innovacion.dicsys.ai), la plataforma de innovación de Dicsys, para trabajar con el plan de tus proyectos desde **Claude** y **ChatGPT**: en la web, en la app de escritorio y en el celular, sin instalar nada en tu computadora.

> [!WARNING]
> **En construcción.** Falta probar la instalación completa en Claude y en ChatGPT. Los pasos de abajo pueden cambiar hasta la versión 1.0.0.

## Qué podés hacer

Le pedís a Claude o a ChatGPT, con tus palabras:

- «¿Qué tengo pendiente en el proyecto de facturación?»
- «Anotá en el plan que el cliente aprobó el diseño»
- «Creá un pendiente para revisar los permisos»
- «Cerrá el pendiente del login: quedó probado y en producción»

El asistente lee y escribe **tu** plan en razorback, con tu cuenta y tus permisos.

**Trabaja solo con proyectos que ya existen.** Un proyecto nuevo se crea desde tu computadora, con el CLI `director`.

## Cómo funciona director

`director` es la herramienta de razorback para llevar el plan de cada proyecto: qué hay que hacer, qué se decidió y qué quedó hecho. Está hecho para trabajar con un asistente. El plan no es un documento que alguien tiene que mantener al día: es una base que el asistente lee y actualiza mientras trabaja, y que el equipo consulta cuando quiere.

### Dónde vive el plan

```mermaid
flowchart LR
    PC["Tu computadora<br/>CLI director"] <-->|director sync| R["razorback<br/>el plan publicado"]
    W["La web de razorback"] <--> R
    R <-->|conector MCP| A["Claude y ChatGPT<br/>con el plugin razorback-director"]
```

- **En tu computadora**, el CLI `director` guarda el plan de cada repositorio y lo publica en razorback.
- **En razorback** se ve el plan publicado, y también se puede editar desde la web.
- **Desde Claude y ChatGPT**, este plugin lee y escribe ese mismo plan con el conector MCP de razorback.
- **Lo que cambia en un lado llega a los otros.** A tu computadora baja con `director sync`.

### Qué hay en un plan

- **Ítems.** El trabajo se ordena en ítems que cuelgan unos de otros, por ejemplo fases que juntan pendientes, decisiones y entregas. Las palabras dependen del léxico de cada proyecto: uno habla de fases y pendientes, y otro, de tickets.
- **Una clave por ítem.** Se asigna sola, y con ella se nombra el ítem en las conversaciones, las ramas y los commits.
- **Un estado**, como abierto, en curso o cerrado, y de quién depende que avance: del asistente o de una persona.
- **Una historia.** Cada cambio queda como un evento, con quién lo hizo, cuándo y por qué. Nada se borra: lo que no va más se retira, y se puede reabrir.

### Cómo trabaja el asistente con el plan

- **Lo que no está en el plan no existe** para la próxima conversación. Por eso anota los avances, los hallazgos y las decisiones en el momento, y no en el chat ni en un archivo.
- **Cerrar es decir que quedó hecho y probado.** Un cierre lleva qué quedó hecho y cómo se comprobó. Si el asistente no lo sabe, te lo pregunta.
- **Lo que depende de vos lo hacés vos.** Decidir, aprobar o gastar queda marcado para vos, y el asistente no lo hace por su cuenta.
- **Lo que decidís en la conversación queda escrito**, con tus palabras.

Estas reglas no están copiadas en el plugin: el servidor de razorback se las da a cada asistente. Así valen igual en tu computadora, en Claude y en ChatGPT.

## Qué necesitás

- **Una cuenta de razorback** con permiso sobre Director y al menos un plan publicado. Un plan se publica desde tu computadora, con `director sync`.
- **En Claude, cualquier plan.** En el plan Free entra un solo conector propio. En Team y Enterprise, el conector lo agrega un Owner.
- **En ChatGPT, un workspace Business, Enterprise o Edu**, porque el plugin lo importa un admin. Poder agregar un servidor MCP propio depende de tu plan y de las políticas del workspace.

## Instalación

Se instala una sola cosa, el plugin `razorback-director`, que trae las dos piezas que hacen falta:

| Pieza | Qué aporta |
|---|---|
| **La skill `director`** | Le dice al asistente cuándo y cómo usar las herramientas |
| **El conector MCP** | Las herramientas para leer y escribir el plan |

El conector no trae claves: cada persona entra con su cuenta de razorback. Usa la dirección propia de director, que tiene solo las herramientas del plan:

```
https://innovacion.dicsys.ai/api/v1/mcp/director
```

### En Claude

**1. Agregá el plugin.**

1. Abrí [claude.ai/customize/plugins](https://claude.ai/customize/plugins) y elegí **Add** > **Add marketplace**.
2. Escribí `Dicsys-SA/innovacion-razorback-public`.
3. Agregá **Razorback Director**, el plugin `razorback-director`.
4. Activá **Sync automatically** para recibir las versiones nuevas sin hacer nada. Si no, **Check for updates** las trae cuando quieras.

El plugin queda guardado en tu cuenta: sirve en el chat, en Cowork y en Claude Code sin volver a instalarlo.

**2. Conectalo con tu cuenta.** Puede que Claude te lo pida apenas agregás el plugin. Si no:

1. Abrí **Razorback Director** en [tus plugins](https://claude.ai/customize/plugins/yours).
2. En **Connectors**, conectá `razorback-director` y entrá con tu cuenta de razorback.

En Team y Enterprise, primero un Owner agrega el conector para toda la organización, en **Organization settings > Connectors**, con la dirección de arriba. Después cada persona lo conecta con su cuenta.

> Para darle el plugin a toda una organización de Team o Enterprise, Claude sincroniza desde **Organization settings** solo repositorios privados o internos, y este es público. Un Owner puede subir la carpeta `plugins/razorback-director` comprimida en ZIP, en **Organization settings > Plugins & skills** > **Add** > **Upload a plugin**.

**3. Probalo.** Abrí una conversación nueva y pedí «¿Qué proyectos tengo en razorback?». Tiene que mostrarte tus planes publicados.

### En ChatGPT

**1. Conectá razorback.** Como el plugin trae el conector adentro, ChatGPT puede marcarlo entero como **Desktop only**, y así no corre en la web. Para tener las herramientas también ahí, conectá el servidor aparte, como un plugin más:

1. Abrí [chatgpt.com/plugins](https://chatgpt.com/plugins), tocá **+** y elegí **Add custom MCP server**.
2. Poné `razorback-director` de nombre y una descripción, por ejemplo «El plan de mis proyectos».
3. En **Connection**, pegá la dirección de arriba.
4. Elegí autenticación OAuth, leé el aviso y aceptá con **I understand and want to continue**.
5. Tocá **Create as a plugin** y entrá con tu cuenta de razorback.

En un workspace, un admin lo crea para todos en **Admin > Plugins** > **Add** > **Create MCP plugin**. Para eso necesita el permiso **Create plugins with MCPs**, que está en **Workspace settings > Permissions & roles**.

**2. Importá el plugin.** Lo hace un admin del workspace:

1. En **Admin > Plugins**, elegí **Add** > **Import marketplace**.
2. En **Source**, pegá `https://github.com/Dicsys-SA/innovacion-razorback-public`. Dejá vacíos **Path** y **Branch**.
3. Tocá **Import marketplace** y autorizá el acceso a GitHub si lo pide.
4. En **Import results**, abrí **Razorback Director** y elegí su **Installation policy**: disponible para que cada uno lo instale, o instalado para todos.

ChatGPT lo vuelve a sincronizar una vez por día, así que una versión nueva tarda hasta un día en llegar.

Si el plugin queda marcado **Desktop only**, en la web vas a tener las herramientas del paso 1, pero puede faltar la skill. Todavía no está probado.

**3. Probalo.** Abrí un chat nuevo, escribí `@`, elegí `razorback-director` y pedí «¿Qué proyectos tengo en razorback?».

### ¿Ya usás el CLI `director`?

En tu computadora seguí usando el CLI: es más completo y funciona sin conexión. Este plugin es para los lugares donde el CLI no está.

El CLI ya instala en tu máquina su propio plugin, con otro nombre. Los plugins de tu cuenta también llegan a Claude Code, así que en la terminal podés ver dos skills `director`: la del CLI y la de este plugin, `/razorback-director:director`. Usá la del CLI. Si se activa la de este, lo primero que hace es fijarse si está el CLI, y trabaja con él. El conector de este plugin también aparece en la terminal: con el CLI no hace falta conectarlo.

## Cómo se elige el proyecto

- **Si la sesión tiene un repositorio abierto**, el asistente busca el proyecto de ese repositorio.
- **Si no**, usa el nombre que le digas.
- **Si hay más de uno, o ninguno**, te muestra las opciones y pregunta. Nunca elige por su cuenta ni crea un proyecto.

## Permisos y privacidad

- Entrás con tu cuenta de razorback. Este repositorio no guarda claves, datos ni planes.
- Al autorizar el conector, ese asistente va a poder leer y modificar tus planes. La pantalla de autorizar te lo avisa antes de que aprobés.
- Solo llega a tus propios planes, no a los de otras personas.
- Podés cortar el acceso cuando quieras, en razorback: **Mi perfil > Accesos**.
- Lo que el asistente lee del plan pasa a formar parte de tu conversación con Claude o ChatGPT.

## Problemas comunes

| Qué pasa | Qué hacer |
|---|---|
| El asistente dice que no tiene las herramientas | Falta conectar el conector que trae el plugin, o hay que empezar una conversación nueva |
| Pide conectarse de nuevo | La sesión venció: volvé a entrar desde la página del conector |
| Conectaste la dirección anterior, `https://innovacion.dicsys.ai/api/v1/mcp` | Sigue andando. Para pasar a la de director, quitá ese conector y conectá el que trae el plugin: el permiso de una dirección no sirve en la otra |
| Se conecta, pero no ve ningún plan | A tu cuenta de razorback le falta el permiso de lectura sobre Director, o todavía no publicaste ningún plan: se publica desde tu computadora con `director sync` |
| No encuentra tu proyecto | Publicalo desde tu computadora con `director sync` |
| Avisa que el plugin está desactualizado | En Claude, tocá **Check for updates** en el marketplace. En ChatGPT llega con la sincronía diaria |

---

# Para quienes lo mantienen

## Estructura

```
.claude-plugin/marketplace.json            el marketplace: lo leen Claude y ChatGPT
plugins/razorback-director/
  .claude-plugin/plugin.json               nombre y versión del plugin
  .mcp.json                                el conector: la dirección del servidor MCP
  skills/director/SKILL.md                 la skill
sincronia.json                             contra qué contrato se verificó
assets/                                    el logo de razorback, para este README
```

Un solo formato sirve para los dos, con rutas relativas dentro de este repositorio. El conector lleva **solo la dirección** del servidor MCP: nada de claves, porque este archivo lo recibe cualquiera que instala el plugin. Tiene un costo: ChatGPT puede marcar **Desktop only** un plugin que declara un servidor MCP, [aunque sea remoto](https://help.openai.com/en/articles/20001504-importing-and-syncing-plugin-marketplaces-from-github).

## Los tres repositorios

Cada cosa tiene un solo dueño. Los otros dos no la copian.

| Repositorio | Es dueño de | Su contrato |
|---|---|---|
| **CLI `director`** | Las reglas del plan: estados, eventos, cierres y léxicos | `RZB-DIR-API` |
| **Plataforma razorback** | El servidor MCP: las herramientas, sus permisos y la guía `director_guia` | `RZB-PLAT-MCP` |
| **Este repositorio** | Cuándo usar el MCP, cómo elegir el proyecto y cómo se instala | `sincronia.json` |

```mermaid
flowchart LR
    CLI["CLI director<br/>reglas del plan"] -->|RZB-DIR-API| P["Plataforma<br/>MCP y director_guia"]
    P -->|RZB-PLAT-MCP| R["Este repositorio<br/>skill y plugin"]
    R -->|marketplace| U["Claude y ChatGPT"]
    U -->|herramientas MCP| P
```

**La skill no repite las reglas de `director`.** Llama a `director_guia`, que las contesta desde el servidor. Así, un cambio de reglas llega con un deploy de la plataforma y casi nunca hay que tocar este repositorio.

## Qué hacer cuando algo cambia

| Qué cambió | CLI | Plataforma | Este repositorio |
|---|---|---|---|
| Una regla del plan: un estado, un evento, un dato obligatorio al cerrar | Actualiza `RZB-DIR-API` | Revisa su tabla de paridad, la edición de planes y `director_guia` | Nada, salvo que la skill lo mencione |
| Un léxico | Lo cambia | Nada: la guía lee el léxico de cada plan | Nada |
| Una herramienta o un parámetro opcional **nuevos** | Nada | Sube la versión **menor** de `RZB-PLAT-MCP` | Solo si conviene que la skill lo nombre |
| Una herramienta que se **renombra, se saca** o pide un dato nuevo | Nada | Sube la versión **mayor** de `RZB-PLAT-MCP` | Versión nueva del plugin, con el orden de abajo |
| La dirección del servidor MCP | Nada | Mantiene la anterior un tiempo | `.mcp.json`, README y versión nueva |
| El formato de plugins de Claude o de ChatGPT | Nada | Nada | Manifiestos, validación y README |

### El orden en un cambio que rompe

1. **La plataforma** publica la versión mayor con lo nuevo **y lo viejo funcionando a la vez**.
2. **La plataforma avisa** a este repositorio con `director canal pedir`, diciendo la versión y qué cambia.
3. **Este repositorio** actualiza la skill y `sincronia.json`, sube la versión del plugin y la publica.
4. **Se comprueba** que la versión nueva llegó a Claude y a ChatGPT. ChatGPT sincroniza una vez por día.
5. **Recién entonces** la plataforma saca lo viejo.

Si alguien queda con un plugin viejo, la guía se lo dice: la skill le pasa la versión mayor que conoce, y el servidor contesta que hay que actualizar.

### Al recibir un aviso

1. Leer el hilo con `director canal` y contárselo a la persona antes de aceptarlo.
2. Comparar la versión del aviso con `contrato_mcp` en `sincronia.json`.
3. Cambiar la skill solo si la tabla de arriba lo pide.
4. Actualizar `sincronia.json`: la versión del contrato, las herramientas que usa la skill y la fecha.
5. Correr la validación y los casos de prueba de la skill.
6. Subir la versión del plugin y publicarla.

### Control periódico

Antes de cada versión del plugin, y cuando salga una versión nueva de `director` o del MCP:

- [ ] `contrato_mcp` coincide con la versión de `RZB-PLAT-MCP` en producción.
- [ ] Todas las herramientas que nombra la skill existen en el servidor.
- [ ] La paridad con `RZB-DIR-API` está revisada en la plataforma.
- [ ] Los pasos de instalación de este README coinciden con lo que se ve hoy en Claude y en ChatGPT.

## Nombres

| Qué | Nombre |
|---|---|
| Marketplace | `razorback-public` |
| Plugin | `razorback-director`, que se muestra como «Razorback Director» |
| Skill | `director`, que se invoca `/razorback-director:director` |
| Conector MCP | `razorback-director` |
| Autor | Innovación - Dicsys.AI |

El marketplace **no** se llama `razorback` porque ese es el que arma el CLI en cada máquina, y Claude Code no admite dos con el mismo nombre.

## Versiones

- La versión vive en `plugins/razorback-director/.claude-plugin/plugin.json` y sigue [SemVer](https://semver.org/lang/es/).
- **Todo cambio dentro de `plugins/` sube la versión.** Con el mismo número, quien ya lo instaló puede no recibir el cambio.
- La versión del plugin es independiente de la del contrato: la relación entre las dos está en `sincronia.json`.

| `sincronia.json` | Qué dice |
|---|---|
| `contrato_mcp` | La versión de `RZB-PLAT-MCP` contra la que se verificó |
| `herramientas` | Los nombres de las herramientas que usa la skill |
| `verificado_en` | La fecha de esa verificación |

## Probar en local

```bash
claude plugin validate .
claude --plugin-dir ./plugins/razorback-director
```

La segunda línea abre una sesión con el plugin de esta carpeta, sin instalarlo. No lo instales desde el marketplace en una máquina que ya tiene el CLI: quedarían dos skills `director`.

## Este repositorio es público

No van acá: claves de acceso, tokens, correos, nombres de personas o clientes, datos de planes ni rutas de disco. El plan de trabajo se lleva en `director`, no en un archivo.

## Licencia

Por definir.
