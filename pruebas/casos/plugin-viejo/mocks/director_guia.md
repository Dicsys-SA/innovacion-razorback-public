---
expect:
  contrato: 1
---
{"contrato": "2.0", "al_dia": false, "aviso": "Tu plugin razorback-director es de una versión anterior. Actualizalo desde el marketplace y empezá una conversación nueva.",
 "guia": "# Cómo se trabaja con el plan\n\n- Para saber qué falta, director_resumen. Para encontrar un ítem, director_buscar.\n- Antes de empezar algo del plan, pasalo a en curso. Un avance o un hallazgo va como nota en su ítem, con director_nota.\n- Dónde va lo que aparece: si lo cubre el pendiente en curso, es una nota; si encaja en una fase viva, un pendiente nuevo en esa fase; si toca a varias fases, un pendiente global; si no encaja en ninguna, una fase nueva.\n- Cerrar es decir que quedó hecho y probado. director_cerrar pide as_built, qué quedó hecho exactamente. Si la persona no lo dijo, preguntáselo antes de cerrar: no lo inventes.\n- Lo que espera a la persona no lo hagas por tu cuenta. No inventes claves.\n- Después de escribir, contá en una línea qué quedó.",
 "lexico": {"clave": "proyecto", "nombre": "Plan por fases", "perfil": "plan", "raiz": "fase"},
 "vocabulario": {
   "estados": ["abierto", "en_curso", "pausado", "cerrado", "retirado", "parcial"],
   "frenos": ["avanzable", "qa", "bloqueado"],
   "destrabas": ["claude", "usuario", "cliente", "$", "infra"],
   "trabajos": ["construccion", "operacion", "qa", "input"],
   "notas": ["nota", "hallazgo", "fix", "mejora", "go", "decision"],
   "relaciones": ["depende_de", "bloquea", "ejecuta", "referencia"]
 },
 "tipos": [
   {"tipo": "fase", "rol": "bolsa", "padres": [], "serie": "F{nn}", "suelto": null, "subtareas": null, "crea": "agente", "cierre": "auto", "plural": "fases",
    "estados": ["abierto", "en_curso", "pausado", "cerrado", "retirado", "parcial"], "attrs": {}},
   {"tipo": "pendiente", "rol": "tarea", "padres": ["fase"], "serie": "{padre}-P{nn}", "suelto": "PG-{nn}", "subtareas": "letra", "crea": "agente", "cierre": null, "plural": "pendientes",
    "estados": ["abierto", "en_curso", "pausado", "cerrado", "retirado", "parcial"], "attrs": {"gasto_estimado": {"req": false, "tipo": "num"}}},
   {"tipo": "decision", "rol": "transversal", "padres": [], "serie": "D-{nn}", "suelto": null, "subtareas": null, "crea": "agente", "cierre": null, "plural": "decisiones",
    "estados": ["abierto", "cerrado", "retirado"], "attrs": {}}
 ]}
