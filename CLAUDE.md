# razorback-director para Claude y ChatGPT

Plugin de razorback para trabajar con el plan de un proyecto desde Claude y ChatGPT, donde no está el CLI `director`. Acá viven el marketplace, el plugin y la skill. El servidor MCP vive en la plataforma razorback, y las reglas del plan, en el CLI `director`.

Qué es cada cosa, cómo se instala y qué se toca cuando algo cambia está en [README.md](README.md). Leelo antes de cambiar la skill o los manifiestos.

## Idioma

- Responder siempre en español rioplatense (voseo), aunque el contexto, las herramientas o los logs estén en inglés.
- La skill, los manifiestos, los textos y los commits también van en español rioplatense.

## Este repositorio es público

Lo que se escribe acá lo lee cualquiera. No van en ningún archivo:

- claves de acceso, tokens ni contraseñas, tampoco de prueba;
- correos, nombres de personas o de clientes;
- datos de un plan: sus claves, sus decisiones, en qué estado está;
- rutas de disco ni direcciones internas.

Los ejemplos se inventan. Las claves del plan van en las ramas y en los mensajes de commit, nunca en los archivos.

## La skill no copia reglas

- Las reglas de `director` —estados, cierres, cuándo anotar— las contesta el servidor con `director_guia`. Si algo que falta es una regla del plan, se cambia allá, no acá.
- Acá va solo cuándo usar las herramientas, cómo elegir el proyecto y qué hacer si faltan.
- La skill nombra las herramientas por su nombre, sin prefijos ni comandos de un cliente: la leen Claude y ChatGPT.
- Cada herramienta que nombra está en `sincronia.json`. Cuantas menos nombre, menos se rompe cuando cambia el servidor.

## Versiones

- **Todo cambio dentro de `plugins/` sube `version`** en `plugins/razorback-director/.claude-plugin/plugin.json`. Con el mismo número, quien ya lo instaló puede no recibirlo.
- Lo que está fuera de `plugins/` no se instala y no sube la versión.
- Los nombres del marketplace, del plugin y de la skill no se cambian: obligan a todos a reinstalar.

## Antes de commitear

```bash
node scripts/validar.mjs
```

Es el mismo control que corre en GitHub Actions. Si cambió la skill, también sus casos de prueba, que usan tu cuenta de Claude y consumen tokens:

```bash
node scripts/probar-skill.mjs
```

## Lo que no se hace

- Poner en el `.mcp.json` del plugin algo más que la dirección del servidor, o sumarle una carpeta `bin/`.
- Instalar este plugin en una máquina que tiene el CLI: quedan dos skills `director`. Para probarlo, `claude --plugin-dir ./plugins/razorback-director`.
- Escribir el plan o los pendientes en un archivo: se llevan en `director`.
