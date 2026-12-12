import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import Navbar from "../components/portfolio/Navbar";
import Footer from "../components/portfolio/Footer";
import AnimatedSection from "../components/common/AnimatedSection";
import WhatsAppButton from "../components/common/WhatsAppButton";
import { Badge, Button } from "../components/ui";
import demos from "../data/demos.json";

const KITS = ["Presupuesto", "Turnos", "Simulador", "Seguimiento", "Pedidos"];
const POR_PAGINA = 24;

export default function Apps() {
  const [texto, setTexto] = useState("");
  const [kit, setKit] = useState("Todos");
  const [rubro, setRubro] = useState("Todos");
  const [visibles, setVisibles] = useState(POR_PAGINA);

  useEffect(() => {
    const anterior = document.title;
    document.title = "Demos · 500 mini apps para negocios · Franco Paredes";
    return () => {
      document.title = anterior;
    };
  }, []);

  const rubros = useMemo(() => {
    const unicos = [...new Set(demos.map((d) => d.rubro))];
    return unicos.sort((a, b) => a.localeCompare(b, "es"));
  }, []);

  const filtrados = useMemo(() => {
    const busqueda = normalizar(texto);
    return demos.filter((d) => {
      if (kit !== "Todos" && d.kit !== kit) return false;
      if (rubro !== "Todos" && d.rubro !== rubro) return false;
      if (!busqueda) return true;
      return normalizar(`${d.rubro} ${d.nombre} ${d.kit} ${d.sustantivo}`).includes(busqueda);
    });
  }, [texto, kit, rubro]);

  const mostrados = filtrados.slice(0, visibles);
  const restantes = filtrados.length - mostrados.length;

  function cambiar(filtro, valor) {
    setVisibles(POR_PAGINA);
    if (filtro === "kit") setKit(valor);
    if (filtro === "rubro") setRubro(valor);
    if (filtro === "texto") setTexto(valor);
  }

  return (
    <div className="bg-canvas text-ink min-h-screen overflow-x-hidden">
      <Navbar ruta="demos" />

      <main id="main-content" className="pt-24 md:pt-32 pb-20">
        <section className="container">
          <AnimatedSection>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="success" size="md">
                <span className="relative flex h-2 w-2 mr-1.5">
                  <span className="animate-pulse-soft absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                </span>
                {demos.length} demos funcionando
              </Badge>
              <span className="font-body text-xs text-ink-subtle">
                Sin registro. Sin instalar nada.
              </span>
            </div>

            <h1 className="mt-6 font-display font-black text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-tight leading-[1.05] text-balance">
              Diseño y código,
              <span className="block bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent">
                500 veces.
              </span>
            </h1>

            <p className="mt-6 font-body text-lg md:text-xl text-ink-muted max-w-2xl leading-relaxed">
              Cada demo es una aplicación real, no una maqueta: calcula totales, propone
              horarios, simula estados de seguimiento y arma el pedido para WhatsApp. Elegí un
              rubro, abrila y probala.
            </p>

            <dl className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4 max-w-2xl">
              <Dato valor="500" etiqueta="apps generadas" />
              <Dato valor="100" etiqueta="rubros de negocio" />
              <Dato valor="10" etiqueta="paletas de color" />
              <Dato valor="5" etiqueta="tipos de app" />
            </dl>
          </AnimatedSection>
        </section>

        <section className="container mt-12">
          <div
            className="sticky top-16 md:top-20 z-40 bg-canvas border-y-4 border-border py-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
            aria-label="Filtros del catálogo"
          >
            <div className="flex flex-col md:flex-row md:items-end gap-4">
              <div className="flex-1">
                <label htmlFor="buscar" className="label-brutal">
                  Buscar
                </label>
                <div className="relative">
                  <Search
                    size={18}
                    aria-hidden="true"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle pointer-events-none"
                  />
                  <input
                    id="buscar"
                    type="search"
                    value={texto}
                    onChange={(e) => cambiar("texto", e.target.value)}
                    placeholder="Rotisería, turnos, pizzería…"
                    className="input-brutal pl-10"
                    autoComplete="off"
                  />
                </div>
              </div>

              <div className="md:w-72">
                <label htmlFor="rubro" className="label-brutal">
                  Rubro
                </label>
                <select
                  id="rubro"
                  value={rubro}
                  onChange={(e) => cambiar("rubro", e.target.value)}
                  className="input-brutal"
                >
                  <option value="Todos">Todos los rubros</option>
                  {rubros.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Chip activo={kit === "Todos"} onClick={() => cambiar("kit", "Todos")}>
                Todas
                <span className="text-ink-muted ml-1">{demos.length}</span>
              </Chip>
              {KITS.map((k) => {
                const total = demos.filter((d) => d.kit === k).length;
                return (
                  <Chip key={k} activo={kit === k} onClick={() => cambiar("kit", k)}>
                    {k}
                    <span className="ml-1 opacity-70">{total}</span>
                  </Chip>
                );
              })}
            </div>

            <p className="mt-4 font-body text-sm text-ink-muted" aria-live="polite">
              <strong className="text-ink">{filtrados.length}</strong> de {demos.length} demos
              {rubro !== "Todos" && <> · {rubro}</>}
              {kit !== "Todos" && <> · {kit}</>}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {mostrados.map((d, i) => (
              <AnimatedSection key={d.slug} delay={Math.min((i % 3) * 60, 180)}>
                <Tarjeta demo={d} />
              </AnimatedSection>
            ))}
          </div>

          {filtrados.length === 0 && (
            <div className="mt-8 card-brutal p-8 text-center">
              <p className="font-display font-bold text-lg">No hay demos con esos filtros.</p>
              <p className="mt-2 font-body text-sm text-ink-muted">
                Probá con otro rubro o limpiá la búsqueda.
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-4"
                onClick={() => {
                  cambiar("texto", "");
                  cambiar("kit", "Todos");
                  cambiar("rubro", "Todos");
                }}
              >
                Limpiar filtros
              </Button>
            </div>
          )}

          {restantes > 0 && (
            <div className="mt-10 flex flex-col items-center gap-3">
              <Button
                variant="secondary"
                size="lg"
                onClick={() => setVisibles((v) => v + POR_PAGINA)}
              >
                Ver {Math.min(POR_PAGINA, restantes)} más
              </Button>
              <span className="font-body text-xs text-ink-subtle">
                Quedan {restantes} demos por mostrar
              </span>
            </div>
          )}
        </section>

        <section className="container mt-16">
          <AnimatedSection>
            <div className="card-brutal p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-6 justify-between">
              <div>
                <p className="section-label">¿Te sirve una de estas?</p>
                <h2 className="font-display font-bold text-xl md:text-2xl">
                  Se activa con tu marca, tus precios y tu número.
                </h2>
                <p className="mt-2 font-body text-sm text-ink-muted max-w-xl leading-relaxed">
                  La demo es el punto de partida: se cambian los datos, se ajusta la paleta a tu
                  identidad y queda publicada en tu dominio.
                </p>
              </div>
              <a
                href="https://wa.me/5492915275183?text=Hola%2C%20vi%20las%20demos%20de%20tu%20portfolio%20y%20quiero%20una%20para%20mi%20negocio."
                target="_blank"
                rel="noopener noreferrer"
                className="btn-brutal btn-primary px-6 py-3 shrink-0"
              >
                Hablemos
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </div>
          </AnimatedSection>
        </section>
      </main>

      <Footer base="/" />
      <WhatsAppButton />
    </div>
  );
}

function Dato({ valor, etiqueta }) {
  return (
    <div>
      <dt className="font-display font-black text-2xl md:text-3xl text-primary leading-none">
        {valor}
      </dt>
      <dd className="mt-1 font-body text-xs text-ink-muted">{etiqueta}</dd>
    </div>
  );
}

function Chip({ activo, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={`btn-brutal px-3 py-1.5 text-xs gap-1.5 ${
        activo ? "btn-primary" : "btn-secondary"
      }`}
    >
      {children}
    </button>
  );
}

function Tarjeta({ demo }) {
  return (
    <a
      href={`/demos/${demo.slug}/`}
      className="card-brutal block h-full flex flex-col"
      aria-label={`Abrir la demo ${demo.nombre} de ${demo.kit}`}
    >
      <div className="border-b-4 border-border bg-surface-muted overflow-hidden">
        <img
          src={`/demos/${demo.slug}/previa.webp`}
          alt={`Captura de la demo ${demo.nombre}: ${demo.kit.toLowerCase()}`}
          width={960}
          height={600}
          loading="lazy"
          decoding="async"
          className="w-full h-auto"
        />
      </div>

      <div className="p-4 flex flex-col gap-3 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="primary" size="sm">
            {demo.kit}
          </Badge>
          <Badge variant="default" size="sm">
            {demo.rubro}
          </Badge>
        </div>

        <div className="flex-1">
          <h3 className="font-display font-bold text-base leading-snug">{demo.nombre}</h3>
          <p className="mt-1 font-body text-xs text-ink-muted leading-relaxed">
            {demo.descripcion}
          </p>
        </div>

        <span className="inline-flex items-center gap-1 font-display font-semibold text-sm text-primary">
          Ver demo
          <ArrowUpRight size={16} aria-hidden="true" />
        </span>
      </div>
    </a>
  );
}

function normalizar(valor) {
  return String(valor || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}
