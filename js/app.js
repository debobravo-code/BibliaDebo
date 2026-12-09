// ================================================================
//  La Biblia resumida — lógica de la app
//  Las pantallas se dibujan aquí. El contenido de cada libro está
//  en data/libros/<id>.json (no hace falta tocar este archivo para
//  agregar o corregir resúmenes).
// ================================================================

const app = document.getElementById('app');
const menu = document.getElementById('menu');

// ---- Estado de la app ----
const estado = {
  grupos: [],              // grupos de libros (Pentateuco, Evangelios…)
  libros: [],              // los 66 libros
  contenido: {},           // contenido cargado de cada libro disponible
  testamento: 'AT',        // pestaña elegida en el inicio
  busqueda: '',            // texto del buscador
  filtro: 'principal',     // filtro de personajes
  leidos: new Set(leer('biblia.leidos', [])),
  favoritos: new Set(leer('biblia.favoritos', [])),
};

// ---- Guardar y leer en el celular (localStorage) ----
function leer(clave, porDefecto) {
  try { return JSON.parse(localStorage.getItem(clave)) ?? porDefecto; }
  catch { return porDefecto; }
}
function guardar(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin espacio o bloqueado */ }
}

// ---- Modo oscuro ----
if (leer('biblia.oscuro', false)) document.body.classList.add('oscuro');
function alternarModo() {
  const oscuro = document.body.classList.toggle('oscuro');
  guardar('biblia.oscuro', oscuro);
  mostrar();
}

// ---- Utilidades ----
// Evita que un texto se interprete como HTML
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Quita tildes para buscar sin importar acentos
const normalizar = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const grupoDe = (libro) => estado.grupos.find((g) => g.id === libro.grupo);
const libroPorId = (id) => estado.libros.find((l) => l.id === id);
const libroPorNombre = (nombre) => estado.libros.find((l) => normalizar(l.nombre) === normalizar(nombre));

const ICONOS = {
  luna: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  sol: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  lupa: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
  volver: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  corazon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-8-4.7-8-10.5a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 10.5-8 10.5z"/></svg>',
  flecha: '<svg class="flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>',
};

// ================================================================
//  Carga de datos
// ================================================================
async function cargarDatos() {
  const indice = await fetch('data/libros.json').then((r) => r.json());
  estado.grupos = indice.grupos;
  estado.libros = indice.libros;

  // Carga el contenido de los libros marcados como disponibles
  const disponibles = estado.libros.filter((l) => l.disponible);
  await Promise.all(disponibles.map(async (l) => {
    try {
      estado.contenido[l.id] = await fetch(`data/libros/${l.id}.json`).then((r) => r.json());
    } catch {
      console.warn('No se pudo cargar', l.id);
    }
  }));
}

// ================================================================
//  Piezas reutilizables
// ================================================================
function tarjetaLibro(libro) {
  const g = grupoDe(libro);
  const leido = estado.leidos.has(libro.id) ? ' · Leído' : '';
  const pendiente = estado.contenido[libro.id] ? '' : ' pendiente';
  const largo = libro.nombre.length > 10 ? ' largo' : '';   // nombres largos con letra más chica
  const info = estado.contenido[libro.id] ? `${libro.capitulos} caps.${leido}` : 'Próximamente';
  return `
    <a class="libro${pendiente}" href="#/libro/${libro.id}" style="background:${g.color}">
      <span class="info">${info}</span>
      <span class="nombre${largo}">${esc(libro.nombre)}</span>
    </a>`;
}

function barraAvance(titulo, leidos, total) {
  const pct = total ? Math.round((leidos / total) * 100) : 0;
  return `
    <div class="avance">
      <div class="fila"><span><strong>${titulo}</strong></span><span>${leidos} de ${total} libros leídos</span></div>
      <div class="barra"><div style="width:${pct}%"></div></div>
    </div>`;
}

function tarjetaPersonaje(p, libro) {
  // Chips "También en": si el libro existe en la app, se puede tocar
  const tambien = (p.tambien || []).map((n) => {
    const l = libroPorNombre(n);
    return l ? `<a href="#/libro/${l.id}">${esc(n)}</a>` : `<span>${esc(n)}</span>`;
  }).join('');
  const deLibro = libro ? `<div class="chips"><small>Libro:</small><a href="#/libro/${libro.id}/personajes">${esc(libro.nombre)}</a></div>` : '';
  return `
    <div class="tarjeta personaje">
      <div class="cabeza">
        <span class="inicial">${esc(p.nombre.charAt(0))}</span>
        <div><strong>${esc(p.nombre)}</strong><span>${esc(p.quien)}</span></div>
      </div>
      <p>${esc(p.hizo)}</p>
      ${tambien ? `<div class="chips"><small>También en:</small>${tambien}</div>` : ''}
      ${deLibro}
    </div>`;
}

function botonesFiltro() {
  const b = (valor, texto) => `<button data-accion="filtro" data-valor="${valor}" class="${estado.filtro === valor ? 'activo' : ''}">${texto}</button>`;
  return `<div class="filtros">${b('principal', 'Principales')}${b('secundario', 'Secundarios')}${b('todos', 'Todos')}</div>`;
}

function cabeceraSimple(titulo, subtitulo) {
  return `
    <header class="cabecera">
      <div class="contenedor fila">
        <div><span class="sub">${subtitulo}</span><h1>${titulo}</h1></div>
        <button class="boton-icono" data-accion="modo" aria-label="Cambiar modo claro u oscuro">${document.body.classList.contains('oscuro') ? ICONOS.sol : ICONOS.luna}</button>
      </div>
    </header>`;
}

// ================================================================
//  Pantalla: Inicio
// ================================================================
function pantallaInicio() {
  app.innerHTML = `
    <header class="cabecera">
      <div class="contenedor">
        <div class="fila">
          <div><span class="sub">Reina-Valera · 66 libros</span><h1>La Biblia resumida</h1></div>
          <button class="boton-icono" data-accion="modo" aria-label="Cambiar modo claro u oscuro">${document.body.classList.contains('oscuro') ? ICONOS.sol : ICONOS.luna}</button>
        </div>
        <label class="buscador">${ICONOS.lupa}
          <input id="buscar" type="search" placeholder="Buscar libro o personaje" aria-label="Buscar libro o personaje" value="${esc(estado.busqueda)}">
        </label>
      </div>
    </header>
    <div class="contenedor" id="zona"></div>`;

  const input = document.getElementById('buscar');
  input.addEventListener('input', () => { estado.busqueda = input.value; dibujarZonaInicio(); });
  dibujarZonaInicio();
}

// Parte de abajo del inicio: libros por grupo o resultados de búsqueda
function dibujarZonaInicio() {
  const zona = document.getElementById('zona');
  const q = normalizar(estado.busqueda.trim());

  if (q) {
    // Busca en nombres de libros y de personajes
    const libros = estado.libros.filter((l) => normalizar(l.nombre).includes(q));
    const personajes = [];
    for (const [id, c] of Object.entries(estado.contenido)) {
      for (const p of c.personajes || []) {
        if (normalizar(p.nombre).includes(q)) personajes.push({ p, libro: libroPorId(id) });
      }
    }
    zona.innerHTML = `
      <div class="contenido">
        ${libros.length ? `<div class="etiqueta-seccion">LIBROS</div><div class="grilla">${libros.map(tarjetaLibro).join('')}</div>` : ''}
        ${personajes.length ? `<div class="etiqueta-seccion" style="margin-top:8px">PERSONAJES</div>${personajes.map((x) => tarjetaPersonaje(x.p, x.libro)).join('')}` : ''}
        ${!libros.length && !personajes.length ? '<p class="vacio">No se encontraron libros ni personajes con ese nombre.</p>' : ''}
      </div>`;
    return;
  }

  const t = estado.testamento;
  const delTestamento = estado.libros.filter((l) => grupoDe(l).testamento === t);
  const leidos = delTestamento.filter((l) => estado.leidos.has(l.id)).length;

  const grupos = estado.grupos.filter((g) => g.testamento === t).map((g) => {
    const libros = estado.libros.filter((l) => l.grupo === g.id);
    return `
      <section class="seccion">
        <div class="titulo-grupo"><h2>${esc(g.nombre)}</h2><span>${libros.length} ${libros.length === 1 ? 'libro' : 'libros'}</span></div>
        <div class="grilla">${libros.map(tarjetaLibro).join('')}</div>
      </section>`;
  }).join('');

  zona.innerHTML = `
    <div class="pestanas">
      <button data-accion="testamento" data-valor="AT" class="${t === 'AT' ? 'activa' : ''}">Antiguo Testamento</button>
      <button data-accion="testamento" data-valor="NT" class="${t === 'NT' ? 'activa' : ''}">Nuevo Testamento</button>
    </div>
    ${barraAvance('Tu avance', leidos, delTestamento.length)}
    ${grupos}
    <div style="height:20px"></div>`;
}

// ================================================================
//  Pantalla: Ficha de un libro
// ================================================================
function pantallaLibro(id, pestana = 'resumen') {
  const libro = libroPorId(id);
  if (!libro) { location.hash = '#/'; return; }
  const g = grupoDe(libro);
  const c = estado.contenido[id];
  const testamento = g.testamento === 'AT' ? 'Antiguo Testamento' : 'Nuevo Testamento';
  const numero = estado.libros.filter((l) => l.grupo === libro.grupo).indexOf(libro) + 1;
  const fav = estado.favoritos.has(id);
  const leido = estado.leidos.has(id);

  const cabecera = `
    <header class="cabecera-libro" style="background:${g.color}">
      <div class="contenedor">
        <div class="fila" style="display:flex;justify-content:space-between;align-items:center">
          <a href="#/" class="boton-icono sin-borde" aria-label="Volver" style="margin-left:-10px">${ICONOS.volver}</a>
          <button class="boton-icono sin-borde ${fav ? 'activo' : ''}" data-accion="favorito" data-valor="${id}" aria-label="${fav ? 'Quitar de favoritos' : 'Agregar a favoritos'}">${ICONOS.corazon}</button>
        </div>
        <div class="ruta">${testamento} · ${esc(g.nombre)} · Libro ${numero}</div>
        <h1>${esc(libro.nombre)}</h1>
        <div class="etiquetas">
          ${c?.autor ? `<span>Autor: ${esc(c.autor)}</span>` : ''}
          <span>${libro.capitulos} ${libro.capitulos === 1 ? 'capítulo' : 'capítulos'}</span>
          ${leido ? '<span>Leído</span>' : ''}
        </div>
      </div>
    </header>`;

  // Libro aún sin contenido
  if (!c) {
    app.innerHTML = cabecera + `
      <div class="contenedor contenido">
        <div class="tarjeta"><p>El resumen de <strong>${esc(libro.nombre)}</strong> todavía no está listo. Se agregará pronto.</p></div>
      </div>`;
    return;
  }

  const tab = (clave, texto) =>
    `<a href="#/libro/${id}/${clave}" class="${pestana === clave ? 'activa' : ''}" style="${pestana === clave ? `color:${g.color};border-color:${g.color}` : ''}">${texto}</a>`;

  let cuerpo = '';
  if (pestana === 'temas') cuerpo = vistaTemas(c);
  else if (pestana === 'personajes') cuerpo = vistaPersonajesLibro(c);
  else cuerpo = vistaResumen(c, g, leido, id);

  app.innerHTML = cabecera + `
    <nav class="pestanas-libro"><div class="contenedor" style="display:contents">
      ${tab('resumen', 'Resumen')}${tab('temas', 'Temas')}${tab('personajes', 'Personajes')}
    </div></nav>
    <div class="contenedor contenido">${cuerpo}</div>`;
}

function vistaResumen(c, g, leido, id) {
  const partes = c.partes.map((p, i) => `
    <details class="tarjeta parte" ${i === 0 ? 'open' : ''}>
      <summary>
        <span class="numero" style="background:${g.color}22;color:${g.color}">${i + 1}</span>
        <span class="titulos"><strong>${esc(p.titulo)}</strong><span>${/^vers/i.test(p.capitulos) ? 'V' + esc(p.capitulos.slice(1)) : (/^\d+$/.test(p.capitulos) ? 'Capítulo ' : 'Capítulos ') + esc(p.capitulos)}</span></span>
        ${ICONOS.flecha}
      </summary>
      <div class="cuerpo">
        ${p.parrafos.map((t) => `<p>${esc(t)}</p>`).join('')}
        <span class="subtitulo-hechos">Hechos clave</span>
        <div class="hechos">${p.hechos.map((h) => `<span>${esc(h)}</span>`).join('')}</div>
      </div>
    </details>`).join('');

  return `
    ${c.versiculo ? `<div class="versiculo"><div class="etiqueta-seccion">VERSÍCULO CLAVE</div><p>"${esc(c.versiculo.texto)}"</p><span>${esc(c.versiculo.cita)}</span></div>` : ''}
    <div class="tarjeta">
      <div class="etiqueta-seccion">DE QUÉ TRATA</div>
      ${c.introduccion.map((t) => `<p>${esc(t)}</p>`).join('')}
    </div>
    ${partes}
    ${c.cierre ? `<div class="tarjeta"><div class="etiqueta-seccion">CÓMO TERMINA</div><p>${esc(c.cierre)}</p></div>` : ''}
    <button class="boton-principal ${leido ? 'hecho' : ''}" data-accion="leido" data-valor="${id}">
      ${ICONOS.check} ${leido ? 'Leído' : 'Marcar como leído'}
    </button>`;
}

function vistaTemas(c) {
  return c.temas.map((t) => `
    <div class="tarjeta tema">
      <h3>${esc(t.nombre)}</h3>
      <p>${esc(t.descripcion)}</p>
      <span class="donde">${esc(t.donde)}</span>
    </div>`).join('');
}

function vistaPersonajesLibro(c) {
  const lista = c.personajes.filter((p) => estado.filtro === 'todos' || p.tipo === estado.filtro);
  return botonesFiltro() + lista.map((p) => tarjetaPersonaje(p)).join('');
}

// ================================================================
//  Pantalla: Todos los personajes
// ================================================================
function pantallaPersonajes() {
  let tarjetas = '';
  for (const l of estado.libros) {
    const c = estado.contenido[l.id];
    if (!c) continue;
    const lista = c.personajes.filter((p) => estado.filtro === 'todos' || p.tipo === estado.filtro);
    tarjetas += lista.map((p) => tarjetaPersonaje(p, l)).join('');
  }
  app.innerHTML = cabeceraSimple('Personajes', 'De todos los libros disponibles') + `
    <div class="contenedor contenido">
      ${botonesFiltro()}
      ${tarjetas || '<p class="vacio">Aún no hay personajes.</p>'}
    </div>`;
}

// ================================================================
//  Pantalla: Favoritos
// ================================================================
function pantallaFavoritos() {
  const libros = estado.libros.filter((l) => estado.favoritos.has(l.id));
  app.innerHTML = cabeceraSimple('Favoritos', 'Tus libros guardados') + `
    <div class="contenedor contenido">
      ${libros.length
        ? `<div class="grilla">${libros.map(tarjetaLibro).join('')}</div>`
        : '<p class="vacio">Todavía no tienes favoritos.<br>Toca el corazón dentro de un libro para guardarlo aquí.</p>'}
    </div>`;
}

// ================================================================
//  Pantalla: Avance
// ================================================================
function pantallaAvance() {
  const cuenta = (t) => {
    const libros = estado.libros.filter((l) => grupoDe(l).testamento === t);
    return [libros.filter((l) => estado.leidos.has(l.id)).length, libros.length];
  };
  const [at, atTotal] = cuenta('AT');
  const [nt, ntTotal] = cuenta('NT');
  const leidos = estado.libros.filter((l) => estado.leidos.has(l.id));

  app.innerHTML = cabeceraSimple('Tu avance', 'Libros que ya leíste') + `
    <div class="contenedor">
      ${barraAvance('Toda la Biblia', at + nt, atTotal + ntTotal)}
      ${barraAvance('Antiguo Testamento', at, atTotal)}
      ${barraAvance('Nuevo Testamento', nt, ntTotal)}
      <div class="contenido">
        ${leidos.length
          ? `<div class="etiqueta-seccion">LIBROS LEÍDOS</div><div class="grilla">${leidos.map(tarjetaLibro).join('')}</div>`
          : '<p class="vacio">Cuando termines un libro, toca "Marcar como leído" al final del resumen.</p>'}
      </div>
    </div>`;
}

// ================================================================
//  Navegación (según lo que viene después del # en la dirección)
// ================================================================
function mostrar() {
  const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const ruta = partes[0] || 'inicio';

  if (ruta === 'libro') pantallaLibro(partes[1], partes[2]);
  else if (ruta === 'personajes') pantallaPersonajes();
  else if (ruta === 'favoritos') pantallaFavoritos();
  else if (ruta === 'avance') pantallaAvance();
  else pantallaInicio();

  // Marca la opción activa del menú inferior
  const activa = ruta === 'libro' ? 'inicio' : ruta;
  menu.querySelectorAll('a').forEach((a) => a.classList.toggle('activo', a.dataset.ruta === activa));
}

window.addEventListener('hashchange', () => { mostrar(); window.scrollTo(0, 0); });

// ---- Botones (un solo escuchador para toda la app) ----
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-accion]');
  if (!b) return;
  const valor = b.dataset.valor;

  switch (b.dataset.accion) {
    case 'modo': alternarModo(); break;
    case 'testamento': estado.testamento = valor; dibujarZonaInicio(); break;
    case 'filtro': estado.filtro = valor; mostrar(); break;
    case 'favorito':
      estado.favoritos.has(valor) ? estado.favoritos.delete(valor) : estado.favoritos.add(valor);
      guardar('biblia.favoritos', [...estado.favoritos]);
      mostrar();
      break;
    case 'leido':
      estado.leidos.has(valor) ? estado.leidos.delete(valor) : estado.leidos.add(valor);
      guardar('biblia.leidos', [...estado.leidos]);
      mostrar();
      break;
  }
});

// ---- Inicio de la app ----
cargarDatos()
  .then(mostrar)
  .catch(() => { app.innerHTML = '<p class="vacio">No se pudo cargar el contenido. Revisa tu conexión e intenta de nuevo.</p>'; });

// ---- Permite usar la app sin internet ----
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
