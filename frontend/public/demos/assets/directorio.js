/* ============================================================================
   directorio.js — buscador y filtros del catálogo de mini apps
   Lee window.__CATALOGO__ (lo genera motor/generar.py) y arma las fichas.
   Sin dependencias. Si el JS falla, la página sigue mostrando el encabezado.
   ========================================================================== */
(function () {
  "use strict";

  var DATOS = window.__CATALOGO__ || [];
  var KITS = window.__KITS__ || [];

  var entrada = document.getElementById("buscar");
  var filtroKit = document.getElementById("filtro-kit");
  var filtroRubro = document.getElementById("filtro-rubro");
  var contenedor = document.getElementById("catalogo");
  var contador = document.getElementById("contador");

  if (!contenedor) return;

  function normalizar(texto) {
    return String(texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function escapar(texto) {
    return String(texto || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function inicial(texto) {
    return normalizar(texto).charAt(0).toUpperCase();
  }

  /* Opciones de los selects, construidas desde los datos. */
  function llenarSelect(select, valores, etiquetaTodos) {
    if (!select) return;
    var opciones = ['<option value="">' + etiquetaTodos + "</option>"];
    valores.forEach(function (valor) {
      opciones.push('<option value="' + escapar(valor) + '">' + escapar(valor) + "</option>");
    });
    select.innerHTML = opciones.join("");
  }

  var rubros = [];
  DATOS.forEach(function (d) {
    if (rubros.indexOf(d.rubro) === -1) rubros.push(d.rubro);
  });
  rubros.sort(function (a, b) { return a.localeCompare(b, "es"); });

  llenarSelect(filtroKit, KITS, "Todos los kits");
  llenarSelect(filtroRubro, rubros, "Todos los rubros");

  function filtrar() {
    var texto = normalizar(entrada ? entrada.value : "").trim();
    var kit = filtroKit ? filtroKit.value : "";
    var rubro = filtroRubro ? filtroRubro.value : "";

    return DATOS.filter(function (d) {
      if (kit && d.kit !== kit) return false;
      if (rubro && d.rubro !== rubro) return false;
      if (!texto) return true;
      var pajar = normalizar(
        [d.rubro, d.nombre, d.kit, d.sustantivo, d.descripcion].join(" ")
      );
      return pajar.indexOf(texto) !== -1;
    });
  }

  function ficha(d) {
    return (
      '<a class="ficha aparece ' + escapar(d.paleta) + '" href="./' + escapar(d.slug) + '/">' +
        '<span class="ficha__arriba">' +
          '<span class="ficha__ini" aria-hidden="true">' + escapar(inicial(d.rubro)) + "</span>" +
          escapar(d.rubro) +
        "</span>" +
        '<span class="ficha__titulo">' + escapar(d.nombre) + " · " + escapar(d.kit) + "</span>" +
        '<span class="ficha__desc">' + escapar(d.descripcion) + "</span>" +
        '<span class="ficha__pie">' +
          '<span class="ficha__kit">' + escapar(d.rubro) + "</span>" +
          "<span>Ver demo →</span>" +
        "</span>" +
      "</a>"
    );
  }

  function render() {
    var lista = filtrar();

    contenedor.innerHTML = lista.length
      ? lista.map(ficha).join("")
      : '<p class="vacio">No hay demos para esa búsqueda. Probá con otro rubro.</p>';

    if (contador) {
      contador.textContent =
        lista.length + " de " + DATOS.length + " demos · " + rubros.length + " rubros";
    }
  }

  [entrada, filtroKit, filtroRubro].forEach(function (el) {
    if (!el) return;
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  render();
})();
