---
expect:
  contrato: 1
---
{"contrato": "1.1", "al_dia": true, "aviso": null,
 "guia": "# Cómo se trabaja con el plan\n\nEste plan es un backlog: sus tickets los crea el tracker.\n\n- Para saber qué falta, director_resumen. Para encontrar un ítem, director_buscar.\n- Dónde va lo que aparece: si lo cubre el pendiente en curso, es una nota; si es de un ticket vivo, un pendiente en ese ticket; si no es de ningún ticket, una extra task. No inventes tickets.\n- Un ticket entra con la clave que le dio el tracker, como JIR-123: director_crear la pide en clave. Si la persona no la dijo, preguntásela antes de crearlo. Nunca la inventes.\n- Cerrar pide as_built, qué quedó hecho. Si la persona no lo dijo, preguntáselo.\n- Después de escribir, contá en una línea qué quedó.",
 "lexico": {"clave": "jira", "nombre": "Backlog de tickets", "perfil": "backlog", "raiz": "ticket"},
 "vocabulario": {
   "estados": ["abierto", "en_curso", "pausado", "cerrado", "retirado", "parcial"],
   "frenos": ["avanzable", "qa", "bloqueado"],
   "destrabas": ["claude", "usuario", "cliente", "$", "infra"],
   "trabajos": ["construccion", "operacion", "qa", "input"],
   "notas": ["nota", "hallazgo", "fix", "mejora", "go", "decision"],
   "relaciones": ["depende_de", "bloquea", "ejecuta", "referencia"]
 },
 "tipos": [
   {"tipo": "ticket", "rol": "bolsa", "padres": [], "serie": null, "suelto": null, "subtareas": null, "crea": "tracker", "cierre": null, "plural": "tickets",
    "estados": ["abierto", "en_curso", "pausado", "cerrado", "retirado", "parcial"], "attrs": {}},
   {"tipo": "pendiente", "rol": "tarea", "padres": ["ticket", "extra"], "serie": "{padre}-P{nn}", "suelto": null, "subtareas": "letra", "crea": "agente", "cierre": null, "plural": "pendientes",
    "estados": ["abierto", "en_curso", "pausado", "cerrado", "retirado", "parcial"], "attrs": {}},
   {"tipo": "extra", "rol": "suelto", "padres": [], "serie": "ET-{nn}", "suelto": null, "subtareas": null, "crea": "agente", "cierre": null, "plural": "extra tasks",
    "estados": ["abierto", "en_curso", "pausado", "cerrado", "retirado", "parcial"], "attrs": {}}
 ]}
