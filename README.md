# razor: director en Claude y ChatGPT

Plugin de [razorback](https://innovacion.dicsys.ai), la plataforma de innovación de Dicsys, para trabajar con el plan de tus proyectos desde **Claude** y **ChatGPT** en la web, en la nube y en el celular, sin instalar nada en tu computadora.

> [!WARNING]
> **En construcción.** El plugin todavía no está publicado y las herramientas de `director` aún no están disponibles en el servidor. Los pasos de instalación de abajo son los que van a valer desde la versión 1.0.0.

## Qué podés hacer

Le pedís a Claude o a ChatGPT, con tus palabras:

- «¿Qué tengo pendiente en el proyecto de facturación?»
- «Anotá en el plan que el cliente aprobó el diseño»
- «Creá un pendiente para revisar los permisos»
- «Cerrá el pendiente del login: quedó probado y en producción»

El asistente lee y escribe **tu** plan en razorback, con tu cuenta y tus permisos. Lo que cambia ahí se ve en la web de razorback y llega a tu computadora con `director sync`.

**Trabaja solo con proyectos que ya existen.** Un proyecto nuevo se crea desde tu computadora, con el CLI `director`.

## Qué necesitás

- Una cuenta de razorback con permiso sobre Director y al menos un plan publicado.
- Una cuenta de Claude o de ChatGPT que admita plugins y servidores MCP propios.

## Instalación

Son dos piezas, y hacen falta las dos:

| Pieza | Qué aporta |
|---|---|
| **El conector MCP** | Las herramientas para leer y escribir el plan |
| **El plugin `razor`** | La skill que le dice al asistente cuándo y cómo usarlas |

La dirección del servidor MCP es la misma en todos lados:

```
https://innovacion.dicsys.ai/api/v1/mcp
```

### Claude

**1. El conector.** Desde la terminal, con Claude Code 2.1.330 o más nuevo (2.1.332 en Team y Enterprise):

```bash
claude mcp add --web razorback https://innovacion.dicsys.ai/api/v1/mcp
```

Se abre claude.ai: confirmá el conector y entrá con tu cuenta de razorback. También se puede hacer todo en la web, en **Customize > Connectors**.

En Team y Enterprise, primero un Owner agrega el conector en **Organization settings > Connectors**. Después cada persona se conecta con su cuenta.

**2. El plugin.** En [claude.ai/customize/plugins](https://claude.ai/customize/plugins):

1. **Add > Add marketplace**.
2. Escribí `Dicsys-SA/innovacion-razorback-public`.
3. Activá `razor`.
4. Si aparece **Sync automatically**, activalo para recibir las versiones nuevas.

Empezá una conversación o una sesión nueva para que cargue.

> Claude solo sincroniza un marketplace para toda una organización si el repositorio es privado o interno, y este es público. Para repartirlo a todos, un Owner puede subir la carpeta `plugins/razor` como ZIP en **Organization settings > Plugins & skills**.

### ChatGPT

Lo configura un administrador del workspace (Business, Enterprise o Edu), desde la web:

1. **El conector:** en [chatgpt.com/plugins](https://chatgpt.com/plugins), **+ > Add custom MCP server**, con la dirección de arriba y autenticación OAuth.
2. **El plugin:** en **Admin > Plugins > Add > Import marketplace**, con `https://github.com/Dicsys-SA/innovacion-razorback-public`.
3. Habilitar los dos para las personas que los van a usar. Cada una se conecta con su cuenta de razorback.

En los planes Plus y Pro la disponibilidad de los servidores MCP propios puede variar.

### ¿Ya usás el CLI `director`?

En tu computadora seguí usando el CLI: es más completo y funciona sin conexión. Este plugin es para los lugares donde el CLI no está.

El CLI ya instala en tu máquina un plugin que también se llama `razor`. **El nombre es el mismo a propósito:** en la terminal, Claude Code carga el del CLI y deja afuera el de tu cuenta. Puede que lo veas como «no cargado», y está bien. Así la skill se llama igual en todos lados: `/razor:director`.

## Cómo se elige el proyecto

- **Si la sesión tiene un repositorio abierto**, el asistente busca el proyecto de ese repositorio.
- **Si no**, usa el nombre que le digas.
- **Si hay más de uno, o ninguno**, te muestra las opciones y pregunta. Nunca elige por su cuenta ni crea un proyecto.

## Permisos y privacidad

- Entrás con tu cuenta de razorback. Este repositorio no guarda claves, datos ni planes.
- Al autorizar el conector elegís si ese asistente puede leer tus planes, escribirlos o ninguna de las dos.
- Solo llega a tus propios planes, no a los de otras personas.
- Podés cortar el acceso cuando quieras, en razorback: **Mi perfil > Accesos**.
- Lo que el asistente lee del plan pasa a formar parte de tu conversación con Claude o ChatGPT.

## Problemas comunes

| Qué pasa | Qué hacer |
|---|---|
| El asistente dice que no tiene las herramientas | Falta el conector, o hay que empezar una conversación nueva |
| Pide conectarse de nuevo | La sesión venció: volvé a entrar desde la página del conector |
| Se conecta, pero no ve ningún plan | Revisá en **Mi perfil > Accesos** que ese acceso incluya los planes |
| No encuentra tu proyecto | Publicalo desde tu computadora con `director sync` |
| Avisa que el plugin está desactualizado | Tocá **Check for updates** en el marketplace, o reinstalalo |

---

# Para quienes lo mantienen

## Estructura

```
.claude-plugin/marketplace.json            el marketplace: lo leen Claude y ChatGPT
plugins/razor/
  .claude-plugin/plugin.json               nombre y versión del plugin
  skills/director/SKILL.md                 la skill
sincronia.json                             contra qué contrato se verificó
```

Un solo formato sirve para los dos, con rutas relativas dentro de este repositorio. El plugin **no declara el servidor MCP**: ChatGPT puede dejar solo para escritorio un plugin que lo trae adentro.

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
| La dirección del servidor MCP | Nada | Mantiene la anterior un tiempo | README y versión nueva |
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
| Plugin | `razor`, que se muestra como «Razorback» |
| Skill | `director`, que se invoca `/razor:director` |
| Conector MCP | `razorback` |
| Autor | Innovación - Dicsys.AI |

El marketplace **no** se llama `razorback` porque ese es el que arma el CLI en cada máquina, y Claude Code no admite dos con el mismo nombre.

## Versiones

- La versión vive en `plugins/razor/.claude-plugin/plugin.json` y sigue [SemVer](https://semver.org/lang/es/).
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
claude --plugin-dir ./plugins/razor
```

La segunda línea abre una sesión con el plugin de esta carpeta, y por esa sesión reemplaza al `razor` que instaló el CLI. No lo instales desde el marketplace en una máquina que ya tiene el CLI: quedarían dos plugins con el mismo nombre.

## Este repositorio es público

No van acá: claves de acceso, tokens, correos, nombres de personas o clientes, datos de planes ni rutas de disco. El plan de trabajo se lleva en `director`, no en un archivo.

## Licencia

Por definir.
