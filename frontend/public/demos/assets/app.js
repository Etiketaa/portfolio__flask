/* ============================================================================
   app.js — comportamiento de los 5 kits
   Lee window.__APP__ (datos de la página) y cablea la interacción.
   Sin dependencias. Si falla el JS, la página sigue siendo legible.
   ========================================================================== */
(function () {
  "use strict";

  var DATOS = window.__APP__ || {};
  var WA_TEL = DATOS.telefono || "5492915275183";

  /* --- Utilidades -------------------------------------------------------- */

  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function $$(sel, raiz) {
    return Array.prototype.slice.call((raiz || document).querySelectorAll(sel));
  }

  function pesos(n) {
    try {
      return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0,
      }).format(n);
    } catch (e) {
      return "$ " + Math.round(n).toLocaleString("es-AR");
    }
  }

  function numero(n, dec) {
    try {
      return new Intl.NumberFormat("es-AR", {
        maximumFractionDigits: dec == null ? 0 : dec,
      }).format(n);
    } catch (e) {
      return String(Math.round(n * 100) / 100);
    }
  }

  function enlaceWa(texto) {
    return "https://wa.me/" + WA_TEL + "?text=" + encodeURIComponent(texto);
  }

  function abrirWa(texto) {
    window.open(enlaceWa(texto), "_blank", "noopener");
  }

  /* Hash estable para simular estados sin backend. */
  function hashDeTexto(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function fechaLarga(iso) {
    var partes = (iso || "").split("-");
    if (partes.length !== 3) return iso;
    var d = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
    var dias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    var meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
      "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return dias[d.getDay()] + " " + d.getDate() + " de " + meses[d.getMonth()];
  }

  /* --- Kit: presupuesto / pedido ----------------------------------------- */

  function kitItems(panel) {
    var esPedido = panel.getAttribute("data-kit") === "pedido";
    var filas = $$(".item", panel);
    var salidaTotal = $("[data-total]", panel);
    var salidaLineas = $("[data-lineas]", panel);
    var boton = $("[data-accion-wa]", panel);
    var detalle = $("[data-detalle]", panel);

    var estado = filas.map(function () { return 0; });

    function render() {
      var total = 0;
      var lineas = [];

      filas.forEach(function (fila, i) {
        var precio = Number(fila.getAttribute("data-precio")) || 0;
        var nombre = fila.getAttribute("data-nombre") || "";
        var cant = estado[i];
        fila.setAttribute("data-activo", cant > 0 ? "1" : "0");
        var salida = $("output", fila);
        if (salida) salida.textContent = cant;
        total += precio * cant;
        if (cant > 0) lineas.push({ nombre: nombre, cant: cant, precio: precio });
      });

      if (salidaTotal) salidaTotal.textContent = pesos(total);

      if (detalle) {
        var n = lineas.reduce(function (a, l) { return a + l.cant; }, 0);
        detalle.textContent = n === 0
          ? "Todavía no elegiste nada"
          : n + (n === 1 ? " ítem" : " ítems");
      }

      if (salidaLineas) {
        salidaLineas.innerHTML = "";
        lineas.forEach(function (l) {
          var li = document.createElement("li");
          li.className = "linea";
          li.innerHTML =
            '<span class="linea__n">' + l.cant + "× " + l.nombre + "</span>" +
            '<span class="linea__p">' + pesos(l.precio * l.cant) + "</span>";
          salidaLineas.appendChild(li);
        });
        salidaLineas.hidden = lineas.length === 0;
      }

      if (boton) boton.disabled = total <= 0;

      panel.__total = total;
      panel.__lineas = lineas;
    }

    filas.forEach(function (fila, i) {
      var menos = $('[data-paso="-1"]', fila);
      var mas = $('[data-paso="1"]', fila);

      function cambiar(delta) {
        estado[i] = Math.max(0, Math.min(20, estado[i] + delta));
        render();
      }

      if (menos) menos.addEventListener("click", function () { cambiar(-1); });
      if (mas) mas.addEventListener("click", function () { cambiar(1); });
    });

    if (boton) {
      boton.addEventListener("click", function () {
        var intro = esPedido ? "Quiero este pedido:" : "Quiero este presupuesto:";
        var cuerpo = panel.__lineas
          .map(function (l) { return "• " + l.cant + "× " + l.nombre + " — " + pesos(l.precio * l.cant); })
          .join("\n");
        abrirWa(intro + "\n" + cuerpo + "\n\nTotal: " + pesos(panel.__total) +
          "\n\n(Probando la demo de " + DATOS.marca + ")");
      });
    }

    render();
  }

  /* --- Kit: turnos ------------------------------------------------------- */

  function kitTurnos(panel) {
    var servicio = $("[data-servicio]", panel);
    var fecha = $("[data-fecha]", panel);
    var chips = $$("[data-horario]", panel);
    var boton = $("[data-accion-wa]", panel);
    var resumen = $("[data-resumen]", panel);
    var elegido = null;

    if (fecha) {
      var hoy = new Date();
      var iso = hoy.toISOString().slice(0, 10);
      fecha.min = iso;
      if (!fecha.value) fecha.value = iso;
    }

    function marcarOcupados() {
      var base = (fecha && fecha.value) || "";
      chips.forEach(function (chip, i) {
        var ocupado = hashDeTexto(base + i) % 7 === 0;
        chip.disabled = ocupado;
        if (ocupado && chip.getAttribute("aria-pressed") === "true") {
          chip.setAttribute("aria-pressed", "false");
          elegido = null;
        }
      });
    }

    function actualizar() {
      var listo = !!(servicio && servicio.value) && !!(fecha && fecha.value) && !!elegido;
      if (boton) boton.disabled = !listo;
      if (resumen) {
        if (!listo) {
          resumen.textContent = "Elegí servicio, día y horario.";
        } else {
          resumen.textContent =
            servicio.value + " · " + fechaLarga(fecha.value) + " a las " + elegido + " hs";
        }
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
        chip.setAttribute("aria-pressed", "true");
        elegido = chip.getAttribute("data-horario");
        actualizar();
      });
    });

    if (fecha) fecha.addEventListener("change", function () { marcarOcupados(); actualizar(); });
    if (servicio) servicio.addEventListener("change", actualizar);

    if (boton) {
      boton.addEventListener("click", function () {
        abrirWa("Quiero reservar un turno:\n• Servicio: " + servicio.value +
          "\n• Fecha: " + fechaLarga(fecha.value) + "\n• Horario: " + elegido + " hs" +
          "\n\n(Probando la demo de " + DATOS.marca + ")");
      });
    }

    marcarOcupados();
    actualizar();
  }

  /* --- Kit: calculadora -------------------------------------------------- */

  function kitCalculadora(panel) {
    var salida = $("[data-resultado]", panel);
    var sufijo = $("[data-sufijo]", panel);
    var nota = $("[data-nota-calculo]", panel);
    var campos = $$("[data-clave]", panel);
    var formula = DATOS.formula || "0";
    var claves = campos.map(function (c) { return c.getAttribute("data-clave"); });

    var calc;
    try {
      calc = new Function(claves.join(","), "return (" + formula + ");");
    } catch (e) {
      calc = function () { return 0; };
    }

    function calcular() {
      var valores = campos.map(function (c) { return Number(c.value) || 0; });
      var r = Number(calc.apply(null, valores));
      if (!isFinite(r)) r = 0;
      var decimales = DATOS.salida && DATOS.salida.decimales != null ? DATOS.salida.decimales : 0;
      if (salida) salida.textContent = numero(r, decimales);
      if (sufijo) sufijo.textContent = (DATOS.salida && DATOS.salida.sufijo) || "";
      if (nota) {
        nota.textContent = (DATOS.salida && DATOS.salida.nota) || "";
        nota.hidden = !(DATOS.salida && DATOS.salida.nota);
      }
      panel.__resultado = r;
    }

    campos.forEach(function (c) {
      c.addEventListener("input", calcular);
      c.addEventListener("change", calcular);
    });

    var boton = $("[data-accion-wa]", panel);
    if (boton) {
      boton.addEventListener("click", function () {
        var detalle = campos.map(function (c) {
          var et = c.getAttribute("data-etiqueta") || c.getAttribute("data-clave");
          var u = c.getAttribute("data-unidad") || "";
          return "• " + et + ": " + c.value + " " + u;
        }).join("\n");
        abrirWa("Hice una simulación:\n" + detalle +
          "\n\nResultado: " + numero(panel.__resultado || 0, DATOS.salida && DATOS.salida.decimales) +
          " " + ((DATOS.salida && DATOS.salida.sufijo) || "") +
          "\n\n(Probando la demo de " + DATOS.marca + ")");
      });
    }

    calcular();
  }

  /* --- Kit: seguimiento -------------------------------------------------- */

  function kitSeguimiento(panel) {
    var entrada = $("[data-codigo]", panel);
    var boton = $("[data-consultar]", panel);
    var caja = $("[data-seguimiento]", panel);
    var pasos = $$(".timeline li", panel);
    var etiqueta = $("[data-estado]", panel);
    var detalle = $("[data-estado-detalle]", panel);

    function consultar() {
      var codigo = (entrada.value || "").trim().toUpperCase();
      if (codigo.length < 3) {
        entrada.focus();
        entrada.setAttribute("aria-invalid", "true");
        return;
      }
      entrada.removeAttribute("aria-invalid");

      var h = hashDeTexto(codigo);
      var avance = 1 + (h % pasos.length);

      pasos.forEach(function (li, i) {
        li.setAttribute("data-hecho", i < avance ? "1" : "0");
      });

      var estados = [
        { t: "Recibido", c: "estado--pendiente" },
        { t: "En revisión", c: "estado--curso" },
        { t: "En proceso", c: "estado--curso" },
        { t: "Listo para retirar", c: "estado--ok" },
      ];
      var e = estados[Math.min(avance - 1, estados.length - 1)];

      if (etiqueta) {
        etiqueta.className = "estado " + e.c;
        etiqueta.textContent = e.t;
      }
      if (detalle) {
        detalle.textContent = avance >= pasos.length
          ? "Tu equipo está listo. Te esperamos en el horario de atención."
          : "Te avisamos por WhatsApp cuando avance el próximo paso.";
      }
      caja.hidden = false;
    }

    if (boton) boton.addEventListener("click", consultar);
    if (entrada) {
      entrada.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") { ev.preventDefault(); consultar(); }
      });
    }
  }

  /* --- Aparición al scroll ------------------------------------------------ */

  function observador() {
    var objetivos = $$(".aparece");
    if (!objetivos.length) return;
    if (!("IntersectionObserver" in window)) {
      objetivos.forEach(function (o) { o.classList.add("es-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("es-visible");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    objetivos.forEach(function (o) { io.observe(o); });
  }

  /* --- Arranque ---------------------------------------------------------- */

  function arrancar() {
    $$("[data-kit]").forEach(function (panel) {
      var kit = panel.getAttribute("data-kit");
      if (kit === "presupuesto" || kit === "pedido") kitItems(panel);
      else if (kit === "turnos") kitTurnos(panel);
      else if (kit === "calculadora") kitCalculadora(panel);
      else if (kit === "seguimiento") kitSeguimiento(panel);
    });
    observador();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrancar);
  } else {
    arrancar();
  }
})();
