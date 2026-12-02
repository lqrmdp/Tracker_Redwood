/* ============================================================
   oracle.js — Información de referencia de Oracle (NO sensible)
   Plan de adopción Redwood para SCM: fechas de "fin de co-existencia"
   por módulo y timeline oficial. Es informativo; no depende del login.
   FUENTE: material de Oracle compartido por Facundo Bodner (grupo de
   líderes), noviembre 2026. Oracle MUEVE estas fechas: para actualizar,
   edita este archivo (RELEASE por módulo, timeline, notas) y vuelve a
   publicar. Publica en window.RW: ORACLE
   ============================================================ */
(function () {
  /* Release de Oracle en que termina la co-existencia: a partir de ese
     release, al tener Redwood activo, la UI clásica deja de verse.
     "enTracker" = nombre del módulo tal cual aparece en este tracker
     (null si Oracle lo lista pero no es una fila del tracker). */
  const coexistencia = [
    { oracle: "Supply Chain Orchestration", release: "26B", enTracker: null },
    { oracle: "Pricing",                    release: "26C", enTracker: null },
    { oracle: "Order Management",           release: "27B", enTracker: "Order Management" },
    { oracle: "Supply Chain Planning",      release: "27B", enTracker: null },
    { oracle: "Product Management",         release: "27B", enTracker: null },
    { oracle: "Manufacturing",              release: "27B", enTracker: "Manufacturing" },
    { oracle: "Self Service Procurement",   release: "27B", enTracker: "Self Service Procurement" },
    { oracle: "Maintenance",                release: "27B", enTracker: "Maintenance" },
    { oracle: "Sourcing",                   release: "27B", enTracker: "Sourcing" },
    { oracle: "Purchasing",                 release: "27B", enTracker: "Purchasing" },
    { oracle: "Supplier Qualification",     release: "27B", enTracker: "Supplier Qualification" },
    { oracle: "Supplier Management",        release: "27B", enTracker: "Supplier Model" }, // Oracle lo llama "Supplier Management"
    { oracle: "Supplier Portal",            release: "27B", enTracker: "Supplier Portal" },
  ];

  /* Mapa módulo-del-tracker -> release (para el tag en la Matriz).
     Se arma desde `coexistencia` tomando solo los que son fila del tracker. */
  const moduloRelease = {};
  coexistencia.forEach((x) => { if (x.enTracker) moduloRelease[x.enTracker] = x.release; });

  /* Timeline oficial de releases (trimestre -> meses aproximados). */
  const timeline = [
    { rel: "26C", meses: "Ago–Oct" },
    { rel: "26D", meses: "Nov–Ene" },
    { rel: "27A", meses: "Feb–Abr" },
    { rel: "27B", meses: "May–Jul" },
    { rel: "27C", meses: "Ago–Oct" },
    { rel: "27D", meses: "Nov–Ene" },
  ];

  /* Excepciones: features puntuales de SCM con tiempos propios. */
  const excepciones = [
    { feat: "SCM (todos)",          detalle: "Las páginas de configuración Redwood que falten se entregan para 27A." },
    { feat: "Sourcing",             detalle: "Negotiation setup & templates." },
    { feat: "Supply Chain Planning", detalle: "Export a spreadsheet para ciertas páginas de setup y opciones de personalización." },
    { feat: "Product Management",   detalle: "Item Class & Item Rules." },
  ];

  const notas = [
    "Uso “pluralista” (clásico + Redwood conviviendo) soportado hasta 26A en SCM, con excepciones de módulo hasta 27A.",
    "Al activar Redwood ves ambas versiones (clásica y nueva) hasta el release de “fin de co-existencia” indicado por módulo; salvo que ocultes la clásica por sandbox a demanda.",
    "Para planificar la migración, revisar los “Classic to Redwood Roadmaps” en Oracle Cloud Customer Connect (SCM Resource Center → “Start here with Redwood”) y las páginas Redwood de cada producto.",
  ];

  const ORACLE = {
    fuente: "Material de Oracle · compartido por Facundo Bodner (grupo de líderes)",
    fecha: "Noviembre 2026",
    tituloPlan: "SCM Redwood Adoption Plan",
    deadline: "Nuevo deadline (movido un trimestre): adopción de todo SCM antes de 27B — para fin de 27A — salvo las excepciones de features.",
    mensajeClave: "La dirección de Oracle es la adopción total de Redwood para aprovechar sus mejoras e innovaciones. La co-existencia (clásico + Redwood) es temporal, por módulo, hasta el release indicado.",
    coexistencia,
    moduloRelease,
    timeline,
    excepciones,
    notas,
  };

  window.RW = Object.assign(window.RW || {}, { ORACLE });
})();
