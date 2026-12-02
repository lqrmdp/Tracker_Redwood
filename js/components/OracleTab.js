/* ============================================================
   OracleTab.js — Pestaña "Adopción Oracle" (informativa).
   Reproduce, de forma legible y mantenible, el plan de adopción
   Redwood de Oracle para SCM: timeline, fin de co-existencia por
   módulo, excepciones y notas. Los datos viven en js/oracle.js.
   Depende de window.RW: ORACLE, Icon, I, BRAND
   Publica en window.RW: OracleTab
   ============================================================ */
(function () {
  const { ORACLE, Icon, I, BRAND } = window.RW;

  function OracleTab() {
    const O = ORACLE;
    return (
      <section className="space-y-5">

        {/* Encabezado + fuente */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: "Georgia, serif" }}>
                {O.tituloPlan}
              </h2>
              <p className="mt-1 text-sm text-gray-500">{O.mensajeClave}</p>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs px-2.5 py-1.5">
              <Icon path={I.Info} className="w-3.5 h-3.5" /> Informativo · solo referencia
            </span>
          </div>
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2.5">
            <Icon path={I.Flag} className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
            <p className="text-sm text-emerald-900 font-medium">{O.deadline}</p>
          </div>
        </div>

        {/* Timeline de releases */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-4">Timeline de releases Oracle</h3>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {O.timeline.map((t) => {
              const hito = t.rel === "27B"; // deadline de adopción
              return (
                <div key={t.rel} className="flex flex-col items-center min-w-[88px] flex-1">
                  <div className="w-full rounded-lg px-2 py-3 text-center font-bold text-sm"
                    style={hito
                      ? { background: BRAND.mid, color: "#fff", boxShadow: "0 2px 8px rgba(124,58,237,.3)" }
                      : { background: "#FCE9B8", color: "#7a5a00" }}>
                    {t.rel}
                  </div>
                  <div className="mt-1.5 text-xs text-gray-500">{t.meses}</div>
                  {hito && <div className="mt-1 text-[10px] font-semibold text-violet-700 text-center leading-tight">adopción<br/>antes de aquí</div>}
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-gray-400">
            Se espera la adopción de todos los productos SCM antes de <span className="font-semibold text-gray-600">27B</span>,
            salvo las excepciones de features de abajo.
          </p>
        </div>

        {/* Fin de co-existencia por módulo */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-1">Fin de co-existencia por módulo</h3>
          <p className="text-xs text-gray-400 mb-4">
            Release a partir del cual, con Redwood activo, la UI clásica <span className="font-medium text-gray-500">deja de verse</span>.
          </p>
          <div className="overflow-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-gray-500 border-b border-gray-200">
                  <th className="px-3 py-2">Módulo (Oracle)</th>
                  <th className="px-3 py-2">En este tracker</th>
                  <th className="px-3 py-2 text-center">Fin de co-existencia</th>
                </tr>
              </thead>
              <tbody>
                {O.coexistencia.map((x) => (
                  <tr key={x.oracle} className="border-b border-gray-100">
                    <td className="px-3 py-2 font-medium text-gray-800">{x.oracle}</td>
                    <td className="px-3 py-2 text-gray-500">
                      {x.enTracker
                        ? (x.enTracker !== x.oracle
                            ? <span>{x.enTracker} <span className="text-gray-300">(= {x.oracle})</span></span>
                            : x.enTracker)
                        : <span className="text-gray-300">— no es fila del tracker —</span>}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <span className={"inline-block rounded px-2 py-0.5 text-xs font-semibold border " +
                        (x.release === "27B"
                          ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                          : "bg-amber-50 text-amber-800 border-amber-200")}>
                        {x.release}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Excepciones de features */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-1">Excepciones (features puntuales)</h3>
          <p className="text-xs text-gray-400 mb-4">Features con tiempos propios, fuera de la regla general de 27B.</p>
          <ul className="divide-y divide-gray-100">
            {O.excepciones.map((e) => (
              <li key={e.feat} className="py-2 flex items-start gap-3">
                <span className="shrink-0 mt-0.5 inline-block rounded-full bg-gray-100 text-gray-700 text-xs font-semibold px-2 py-0.5">{e.feat}</span>
                <span className="text-sm text-gray-600">{e.detalle}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Notas */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-3">Notas</h3>
          <ul className="space-y-2">
            {O.notas.map((n, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <Icon path={I.Check} className="w-4 h-4 mt-0.5 shrink-0" style={{ color: BRAND.mid }} />
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Fuente */}
        <p className="text-xs text-gray-400 px-1">
          <span className="font-medium text-gray-500">Fuente:</span> {O.fuente} · <span className="font-medium text-gray-500">{O.fecha}</span>.
          Oracle actualiza estas fechas periódicamente; este bloque es una referencia editable.
        </p>
      </section>
    );
  }

  window.RW = Object.assign(window.RW || {}, { OracleTab });
})();
