/* ============================================================
   HoursTab.js — pestaña "Estimaciones y tiempo dedicado"
   Cruza cada caso (cliente × módulo) con las horas de Redmine por
   número de ticket. Agrupa por módulo con subtotal y promedio de
   los casos Activo (el dato útil para estimar).
   Las horas se cargan desde Supabase (tabla `hours`), que se
   actualiza pegando el bloque que genero desde Redmine.
   Depende de window.RW: MODULES, ESTADOS, ESTADO_ORDER, keyOf,
   FilterSelect, Icon, I, fmtDateTime, saveHours, CLIENTS, PMS
   Publica en window.RW: HoursTab
   ============================================================ */
(function () {
  const { useState, useMemo } = React;
  const { MODULES, ESTADOS, ESTADO_ORDER, keyOf, FilterSelect, Icon, I, fmtDateTime, saveHours, refreshFromRedmine, BRAND } = window.RW;

  /* Extrae todos los números de ticket (4–6 dígitos) del texto libre. */
  function ticketsOf(cell) {
    if (!cell || !cell.ticket) return [];
    const m = String(cell.ticket).match(/\d{4,6}/g);
    return m ? Array.from(new Set(m)) : [];
  }
  const fmtH = (v) => (v == null ? "" : Number(v).toFixed(1));

  function HoursTab({ cells, hoursData, testMode, onSaved }) {
    const CLIENTS = window.RW.CLIENTS || [];
    const PMS = window.RW.PMS || [];
    const map = (hoursData && hoursData.map) || {};

    const [fModulo, setFModulo] = useState("");
    const [fCliente, setFCliente] = useState("");
    const [fPM, setFPM] = useState("");
    const [fEstado, setFEstado] = useState("");
    const [showAll, setShowAll] = useState(false);
    const [sortBy, setSortBy] = useState("dedicado");
    const [sortDir, setSortDir] = useState("desc");
    const [showImport, setShowImport] = useState(false);
    const [pasteText, setPasteText] = useState("");
    const [importMsg, setImportMsg] = useState("");
    const [saving, setSaving] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [refreshMsg, setRefreshMsg] = useState("");

    /* ---------- Actualizar desde Redmine (Edge Function) ---------- */
    async function actualizarRedmine() {
      setRefreshMsg(""); setRefreshing(true);
      try {
        const r = await refreshFromRedmine();
        const n = (r && r.tickets != null) ? r.tickets : "?";
        const f = (r && r.fallidos) ? ` · ${r.fallidos} sin encontrar` : "";
        setRefreshMsg(`✓ Actualizado desde Redmine: ${n} tickets${f}.`);
      } catch (e) {
        setRefreshMsg("No se pudo actualizar desde Redmine: " + ((e && e.message) || "error"));
      }
      setRefreshing(false);
    }

    /* ---------- Una fila por caso ---------- */
    const rows = useMemo(() => {
      const out = [];
      MODULES.forEach((mod) => CLIENTS.forEach((cl) => {
        const cell = cells[keyOf(cl.c, mod.m)] || {};
        const estado = cell.estado || "SIN";
        const tks = ticketsOf(cell);
        const cruza = estado === "ACTIVO" || estado === "CURSO";
        let estim = null, dedic = null, faltanTickets = false;
        if (cruza && tks.length) {
          tks.forEach((t) => {
            const h = map[t];
            if (h) {
              if (h.estimacion != null && h.estimacion !== "") estim = (estim || 0) + Number(h.estimacion);
              if (h.dedicado != null && h.dedicado !== "") dedic = (dedic || 0) + Number(h.dedicado);
            } else { faltanTickets = true; }
          });
        }
        out.push({
          modulo: mod.m, grupo: mod.g, cliente: cl.c, pm: cl.pm, estado,
          tickets: tks, estim, dedic, cruza, sinTicket: cruza && tks.length === 0, faltanTickets,
        });
      }));
      return out;
    }, [cells, hoursData]);

    /* ---------- Filtros ---------- */
    const filtered = rows.filter((r) => {
      if (fModulo && r.modulo !== fModulo) return false;
      if (fCliente && r.cliente !== fCliente) return false;
      if (fPM && r.pm !== fPM) return false;
      if (fEstado) return r.estado === fEstado;           // estado explícito manda
      return showAll || r.estado === "ACTIVO" || r.estado === "CURSO";
    });

    function sortVal(r, key) {
      if (key === "cliente") return r.cliente.toLowerCase();
      if (key === "pm") return r.pm.toLowerCase();
      if (key === "estado") return ESTADO_ORDER.indexOf(r.estado);
      if (key === "estim") return r.estim == null ? -1 : r.estim;
      if (key === "dedicado") return r.dedic == null ? -1 : r.dedic;
      return r.cliente.toLowerCase();
    }
    function toggleSort(key) {
      if (sortBy === key) setSortDir(sortDir === "asc" ? "desc" : "asc");
      else { setSortBy(key); setSortDir(key === "cliente" || key === "pm" ? "asc" : "desc"); }
    }

    /* ---------- Agrupado por módulo (orden del catálogo) ---------- */
    const grupos = useMemo(() => {
      const byMod = {};
      filtered.forEach((r) => { (byMod[r.modulo] = byMod[r.modulo] || []).push(r); });
      const dir = sortDir === "asc" ? 1 : -1;
      return MODULES.filter((m) => byMod[m.m]).map((m) => {
        const list = byMod[m.m].slice().sort((a, b) => {
          const va = sortVal(a, sortBy), vb = sortVal(b, sortBy);
          return va < vb ? -dir : va > vb ? dir : a.cliente.localeCompare(b.cliente);
        });
        const subEstim = list.reduce((s, r) => s + (r.estim || 0), 0);
        const subDedic = list.reduce((s, r) => s + (r.dedic || 0), 0);
        const activos = list.filter((r) => r.estado === "ACTIVO" && r.dedic != null).map((r) => r.dedic);
        const prom = activos.length ? activos.reduce((a, b) => a + b, 0) / activos.length : null;
        return { modulo: m.m, list, subEstim, subDedic, prom, nActivos: activos.length };
      });
    }, [filtered, sortBy, sortDir]);

    /* ---------- Guardar horas (pegar bloque de Redmine) ---------- */
    async function guardarHoras() {
      setImportMsg("");
      let obj;
      try { obj = JSON.parse(pasteText); }
      catch (e) { setImportMsg("El texto pegado no es un JSON válido."); return; }
      if (!obj || typeof obj.map !== "object" || Array.isArray(obj.map)) {
        setImportMsg("El bloque debe tener un objeto «map» con los tickets."); return;
      }
      const n = Object.keys(obj.map).length;
      const data = { updatedAt: new Date().toISOString(), origen: obj.origen || "Pegado manual", map: obj.map };
      setSaving(true);
      try {
        if (!testMode) await saveHours(data);
        onSaved(data);
        setShowImport(false); setPasteText("");
        setImportMsg("");
      } catch (e) { setImportMsg("No se pudo guardar: " + (e.message || "error")); }
      setSaving(false);
    }

    const totalFilas = filtered.length;
    const SortHead = ({ k, children, align }) => (
      <th onClick={() => toggleSort(k)}
        className={"px-3 py-2 cursor-pointer select-none hover:text-gray-700 " + (align === "right" ? "text-right" : "text-left")}>
        {children}{sortBy === k ? (sortDir === "asc" ? " ▲" : " ▼") : ""}
      </th>
    );

    return (
      <section className="space-y-4">
        {/* Encabezado + estado de los datos */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: "Georgia, serif" }}>Estimaciones y tiempo dedicado</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {hoursData
                ? <>Datos de horas al: <span className="font-medium text-gray-700">{fmtDateTime(hoursData.updatedAt)}</span> · origen: {hoursData.origen || "—"} · {Object.keys(map).length} tickets</>
                : <span className="text-amber-700">Aún no se han cargado horas. Usa «Actualizar horas».</span>}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-2">
              <button onClick={actualizarRedmine} disabled={refreshing}
                className="flex items-center gap-1.5 text-sm font-semibold text-white rounded-lg px-3 py-2 disabled:opacity-60"
                style={{ background: BRAND.mid }}>
                <Icon path={I.Reload} className={"w-4 h-4 " + (refreshing ? "animate-spin" : "")} />
                {refreshing ? "Actualizando…" : "Actualizar desde Redmine"}
              </button>
              <button onClick={() => { setShowImport((v) => !v); setImportMsg(""); }}
                className="flex items-center gap-1.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg px-3 py-2 hover:bg-gray-50">
                Pegar manual
              </button>
            </div>
            {refreshMsg && (
              <p className={"text-xs " + (refreshMsg.startsWith("✓") ? "text-emerald-700" : "text-rose-600")}>{refreshMsg}</p>
            )}
          </div>
        </div>

        {/* Caja para pegar el bloque de Redmine */}
        {showImport && (
          <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 space-y-2">
            <p className="text-sm text-violet-900 font-medium">Pegar bloque de horas (generado desde Redmine)</p>
            <p className="text-xs text-violet-700">
              Esto <b>reemplaza</b> las horas cargadas{hoursData ? <> el {fmtDateTime(hoursData.updatedAt)}</> : ""} para <b>todo el equipo</b>.
            </p>
            <textarea value={pasteText} onChange={(e) => setPasteText(e.target.value)} rows={6}
              placeholder='{"origen":"Redmine — 2026-11-03","map":{"24846":{"dedicado":73.25,"estimacion":null,"estado":"Pendiente Cliente","asunto":"…","proyecto":"…","facturacion":"T&M"}}}'
              className="w-full bg-white border border-violet-300 rounded-lg px-3 py-2 text-xs font-mono outline-none focus:ring-2 focus:ring-violet-400" />
            {importMsg && <p className="text-sm text-rose-600 flex items-center gap-1"><Icon path={I.Warn} className="w-4 h-4" /> {importMsg}</p>}
            <div className="flex justify-end gap-2">
              <button onClick={() => { setShowImport(false); setPasteText(""); setImportMsg(""); }}
                className="px-3 py-1.5 text-sm text-gray-600 rounded-lg hover:bg-white">Cancelar</button>
              <button onClick={guardarHoras} disabled={saving || !pasteText.trim()}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-white rounded-lg disabled:opacity-60" style={{ background: BRAND.mid }}>
                {saving ? <Icon path={I.Reload} className="w-4 h-4 animate-spin" /> : <Icon path={I.Check} className="w-4 h-4" />} Guardar horas
              </button>
            </div>
          </div>
        )}

        {/* Filtros */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-xs uppercase tracking-wide text-gray-500 mr-1">
            <Icon path={I.Filter} className="w-3.5 h-3.5" /> Filtros
          </span>
          <FilterSelect value={fModulo} onChange={setFModulo} placeholder="Todos los módulos" options={MODULES.map((m) => m.m)} />
          <FilterSelect value={fCliente} onChange={setFCliente} placeholder="Todos los clientes" options={CLIENTS.map((c) => c.c)} />
          <FilterSelect value={fPM} onChange={setFPM} placeholder="Todos los PMs" options={PMS} />
          <FilterSelect value={fEstado} onChange={setFEstado} placeholder="Activo + En curso" options={ESTADO_ORDER} labels={(v) => ESTADOS[v].label} />
          <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer ml-1">
            <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
            Mostrar todos
          </label>
          {(fModulo || fCliente || fPM || fEstado) && (
            <button onClick={() => { setFModulo(""); setFCliente(""); setFPM(""); setFEstado(""); }}
              className="text-xs text-gray-500 underline hover:text-gray-700">Limpiar</button>
          )}
        </div>

        {/* Tabla agrupada por módulo */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-auto" style={{ maxHeight: "68vh" }}>
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 bg-white z-10 text-xs uppercase tracking-wide text-gray-500 border-b border-gray-200">
              <tr>
                <SortHead k="cliente">Cliente</SortHead>
                <SortHead k="pm">PM</SortHead>
                <SortHead k="estado">Estado</SortHead>
                <th className="px-3 py-2 text-left">Ticket(s)</th>
                <SortHead k="estim" align="right">Estim. (h)</SortHead>
                <SortHead k="dedicado" align="right">Dedicado (h)</SortHead>
              </tr>
            </thead>
            <tbody>
              {grupos.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No hay casos con estos filtros.</td></tr>
              )}
              {grupos.map((g) => (
                <React.Fragment key={g.modulo}>
                  <tr>
                    <td colSpan={6} className="px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-white" style={{ background: BRAND.mid }}>
                      {g.modulo}
                    </td>
                  </tr>
                  {g.list.map((r) => {
                    const est = ESTADOS[r.estado];
                    return (
                      <tr key={r.cliente + "|" + r.modulo} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-3 py-1.5 font-medium text-gray-800 whitespace-nowrap">{r.cliente}</td>
                        <td className="px-3 py-1.5 text-gray-600 whitespace-nowrap">{r.pm}</td>
                        <td className="px-3 py-1.5">
                          <span className={"inline-block rounded-full px-2 py-0.5 text-xs font-medium " + est.bg + " " + est.text}>{est.label}</span>
                        </td>
                        <td className="px-3 py-1.5 text-gray-600 text-xs">
                          {r.tickets.length > 0 ? (
                            <span>
                              {r.tickets.join(", ")}
                              {r.faltanTickets && <span className="ml-1 text-amber-600" title="Alguno no está en el export de horas">⚠</span>}
                            </span>
                          ) : r.sinTicket ? (
                            <span className="text-amber-600">Sin ticket</span>
                          ) : ""}
                        </td>
                        <td className="px-3 py-1.5 text-right tabular-nums text-gray-800">{fmtH(r.estim)}</td>
                        <td className="px-3 py-1.5 text-right tabular-nums text-gray-800">{fmtH(r.dedic)}</td>
                      </tr>
                    );
                  })}
                  <tr className="border-b-2 border-gray-200 bg-gray-50 text-gray-700">
                    <td colSpan={3} className="px-3 py-1.5 text-xs font-semibold">
                      Subtotal {g.modulo}
                      {g.prom != null && <span className="ml-2 font-normal text-emerald-700">· Prom. Activos: {fmtH(g.prom)} h ({g.nActivos})</span>}
                    </td>
                    <td></td>
                    <td className="px-3 py-1.5 text-right tabular-nums font-semibold">{g.subEstim ? fmtH(g.subEstim) : ""}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums font-semibold">{g.subDedic ? fmtH(g.subDedic) : ""}</td>
                  </tr>
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-400">
          {totalFilas} casos mostrados · Horas en blanco en Potencial / No aplica / Sin capturar, o cuando falta el ticket.
          El <b>promedio de Activos</b> es la referencia útil para estimar.
        </p>
      </section>
    );
  }

  window.RW = Object.assign(window.RW || {}, { HoursTab });
})();
