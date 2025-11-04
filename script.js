// === PRODUCTOS PREDEFINIDOS (30 elementos) ===
const PRODUCTOS_INICIALES = [
  { id: 1, nombre: "MC647193-CN", cantidad: 0 },
  { id: 2, nombre: "MC647150", cantidad: 0 },
  { id: 3, nombre: "MC647150-B", cantidad: 0 },
  { id: 4, nombre: "MC647150-CN", cantidad: 0 },
  { id: 5, nombre: "MC647150-D", cantidad: 0 },
  { id: 6, nombre: "MC647164", cantidad: 0 },
  { id: 7, nombre: "MC647164-B", cantidad: 0 },
  { id: 8, nombre: "MC647164-CN", cantidad: 0 },
  { id: 9, nombre: "MC647164-D", cantidad: 0 },
  { id: 10, nombre: "MC64719", cantidad: 0 },
  { id: 11, nombre: "MC647193-B", cantidad: 0 },
  { id: 12, nombre: "MC647193-D", cantidad: 0 },
  { id: 13, nombre: "MC647453", cantidad: 0 },
  { id: 14, nombre: "MC647453-B", cantidad: 0 },
  { id: 15, nombre: "MC647453-CN", cantidad: 0 },
  { id: 16, nombre: "MC647453-D", cantidad: 0 },
  { id: 17, nombre: "MC647638", cantidad: 0 },
  { id: 18, nombre: "MC647638-B", cantidad: 0 },
  { id: 19, nombre: "MC647638-CN", cantidad: 0 },
  { id: 20, nombre: "MC647638-D", cantidad: 0 },
  { id: 21, nombre: "RC657150", cantidad: 0 },
  { id: 22, nombre: "RC657150P", cantidad: 0 },
  { id: 23, nombre: "RC657164", cantidad: 0 },
  { id: 24, nombre: "RC657164P", cantidad: 0 },
  { id: 25, nombre: "RC657193", cantidad: 0 },
  { id: 26, nombre: "RC657193P", cantidad: 0 },
  { id: 27, nombre: "RC657453", cantidad: 0 },
  { id: 28, nombre: "RC657453P", cantidad: 0 },
  { id: 29, nombre: "RC657638", cantidad: 0 },
  { id: 30, nombre: "RC657638P", cantidad: 0 }
];

const STORAGE_KEY = 'inventario_tambores_v2';

class Inventario {
  static cargar() {
    // Limpiar datos antiguos si existen
    const viejo = localStorage.getItem('inventario');
    if (viejo) localStorage.removeItem('inventario');

    let datos = localStorage.getItem(STORAGE_KEY);
    if (!datos) {
      this.guardar(PRODUCTOS_INICIALES);
      return [...PRODUCTOS_INICIALES];
    }

    try {
      const parseados = JSON.parse(datos);
      // Validar que sean exactamente los productos esperados
      if (Array.isArray(parseados) && parseados.length === 30 && parseados.every(p => p.id && p.nombre)) {
        return parseados;
      }
    } catch (e) {
      console.warn('Datos corruptos. Reiniciando inventario.');
    }

    // Si hay error o datos inválidos, reiniciar
    this.guardar(PRODUCTOS_INICIALES);
    return [...PRODUCTOS_INICIALES];
  }

  static guardar(productos) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(productos));
  }

  static actualizarCantidad(id, cantidad) {
    const productos = this.cargar();
    const idx = productos.findIndex(p => p.id === id);
    if (idx !== -1) {
      productos[idx].cantidad = Math.max(0, parseInt(cantidad) || 0);
      this.guardar(productos);
    }
  }
}

// === BÚSQUEDA EN TIEMPO REAL ===
let productosFiltrados = [];

function filtrarProductos(termino) {
  const term = termino.trim().toLowerCase();
  if (!term) {
    productosFiltrados = Inventario.cargar();
  } else {
    productosFiltrados = Inventario.cargar().filter(p =>
      p.nombre.toLowerCase().includes(term)
    );
  }
  renderizarVistaActual();
}

function inicializarBusqueda() {
  const searchInput = document.getElementById('search-input');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    filtrarProductos(e.target.value);
  });

  // Limpiar al cargar
  searchInput.value = '';
  productosFiltrados = Inventario.cargar();
}

// === RENDERIZADO CON BÚSQUEDA ===
function renderizarVistaActual() {
  if (document.getElementById('productos-grid')) {
    renderizarProductosVer();
  } else if (document.getElementById('edit-grid')) {
    renderizarEdicion();
  }
}

function renderizarProductosVer() {
  const grid = document.getElementById('productos-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const productos = document.getElementById('search-input')?.value 
    ? productosFiltrados 
    : Inventario.cargar();

  if (productos.length === 0) {
    grid.innerHTML = '<div class="no-results">No se encontraron tambores</div>';
    return;
  }

  productos.forEach(p => {
    const div = document.createElement('div');
    div.className = 'producto-card';
    div.innerHTML = `
      <div class="nombre" title="${p.nombre}">${p.nombre}</div>
      <div class="cantidad">${p.cantidad}</div>
    `;
    const cantEl = div.querySelector('.cantidad');
    aplicarStockClass(p.cantidad, cantEl);
    grid.appendChild(div);
  });
}

function renderizarEdicion() {
  const grid = document.getElementById('edit-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const productos = document.getElementById('search-input')?.value 
    ? productosFiltrados 
    : Inventario.cargar();

  if (productos.length === 0) {
    grid.innerHTML = '<div class="no-results">No se encontraron tambores</div>';
    return;
  }

  productos.forEach(p => {
    const div = document.createElement('div');
    div.className = 'edit-card';
    div.innerHTML = `
      <div class="nombre-fijo" title="${p.nombre}">${p.nombre}</div>
      <div class="cantidad-actual">
        <strong>Cantidad actual:</strong> <span class="valor-actual">${p.cantidad}</span>
      </div>
      <div class="modificar-control">
        <input type="number" value="1" min="0" class="mod-cantidad">
        <button type="button" class="btn-sumar">Sumar</button>
        <button type="button" class="btn-restar">Restar</button>
      </div>
      <div class="cantidad-control">
        <button type="button" class="btn-decrement">−</button>
        <input type="number" value="${p.cantidad}" min="0" data-id="${p.id}" class="edit-cantidad">
        <button type="button" class="btn-increment">+</button>
      </div>
      <button type="button" class="btn-small btn-success">Guardar Cambios</button>
    `;
    grid.appendChild(div);
    aplicarStockClass(p.cantidad, div.querySelector('.valor-actual'));
    aplicarStockClass(p.cantidad, div.querySelector('.edit-cantidad'));
  });

  // Re-asignar event listeners después de renderizar
  const editGrid = document.getElementById('edit-grid');
  if (editGrid) {
    editGrid.removeEventListener('click', handleEditClick);
    editGrid.removeEventListener('input', handleInputChange);
    editGrid.addEventListener('click', handleEditClick);
    editGrid.addEventListener('input', handleInputChange);
  }
}

// === EVENT HANDLERS ===
function handleEditClick(e) {
  const btn = e.target;
  const card = btn.closest('.edit-card');
  if (!card) return;

  const inputMod = card.querySelector('.mod-cantidad');
  const inputCant = card.querySelector('.edit-cantidad');
  const valorActual = card.querySelector('.valor-actual');
  const id = parseInt(inputCant.dataset.id);

  let delta = parseInt(inputMod.value) || 0;
  let nuevaCant = parseInt(inputCant.value) || 0;

  if (btn.classList.contains('btn-decrement')) {
    cambiarCantidad(id, -1);
  } else if (btn.classList.contains('btn-increment')) {
    cambiarCantidad(id, 1);
  } else if (btn.classList.contains('btn-sumar') && delta > 0) {
    nuevaCant += delta;
    actualizarCantidadVisual(card, nuevaCant);
  } else if (btn.classList.contains('btn-restar') && delta > 0) {
    nuevaCant = Math.max(0, nuevaCant - delta);
    actualizarCantidadVisual(card, nuevaCant);
  } else if (btn.classList.contains('btn-success')) {
    Inventario.actualizarCantidad(id, nuevaCant);
    mostrarNotificacion('Cantidad guardada');
    refrescarVistaActual();
  }
}

function handleInputChange(e) {
  if (e.target.matches('.edit-cantidad')) {
    const val = Math.max(0, parseInt(e.target.value) || 0);
    e.target.value = val;
    const card = e.target.closest('.edit-card');
    actualizarCantidadVisual(card, val);
  }
  if (e.target.matches('.mod-cantidad')) {
    const val = parseInt(e.target.value);
    e.target.value = isNaN(val) || val < 0 ? '' : val;
  }
}

function cambiarCantidad(id, delta) {
  const input = document.querySelector(`.edit-cantidad[data-id="${id}"]`);
  if (!input) return;
  let val = parseInt(input.value) || 0;
  val = Math.max(0, val + delta);
  input.value = val;
  const card = input.closest('.edit-card');
  actualizarCantidadVisual(card, val);
}

function actualizarCantidadVisual(card, nuevaCant) {
  const inputCant = card.querySelector('.edit-cantidad');
  const valorActual = card.querySelector('.valor-actual');
  inputCant.value = nuevaCant;
  valorActual.textContent = nuevaCant;
  aplicarStockClass(nuevaCant, valorActual);
  aplicarStockClass(nuevaCant, inputCant);
}

function refrescarVistaActual() {
  renderizarVistaActual();
}

function mostrarNotificacion(mensaje) {
  const notif = document.createElement('div');
  notif.textContent = mensaje;
  notif.style.cssText = `
    position: fixed; top: 20px; right: 20px; background: #28a745; color: white;
    padding: 12px 20px; border-radius: 6px; z-index: 1000; font-size: 14px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15); transition: opacity 0.3s ease;
  `;
  document.body.appendChild(notif);
  setTimeout(() => notif.style.opacity = '0', 2000);
  setTimeout(() => notif.remove(), 2500);
}

function aplicarStockClass(cantidad, elemento) {
  elemento.classList.remove('stock-bajo', 'stock-cero');
  if (cantidad === 0) elemento.classList.add('stock-cero');
  else if (cantidad < 100) elemento.classList.add('stock-bajo');
}

function configurarVolverArriba() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 300);
  });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function inicializarTema() {
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = saved === 'dark' || (!saved && prefersDark);
  document.body.classList.toggle('dark', isDark);
  document.body.classList.toggle('light', !isDark);
  actualizarIconoTema(!isDark);

  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const isLight = document.body.classList.contains('light');
      document.body.classList.toggle('light', !isLight);
      document.body.classList.toggle('dark', isLight);
      localStorage.setItem('theme', isLight ? 'dark' : 'light');
      actualizarIconoTema(!isLight);
    });
  }
}

function actualizarIconoTema(isLight) {
  const icon = document.querySelector('#theme-toggle i');
  if (icon) icon.className = isLight ? 'fas fa-sun' : 'fas fa-moon';
}

// === INICIALIZACIÓN ===
document.addEventListener('DOMContentLoaded', () => {
  inicializarTema();
  configurarVolverArriba();
  inicializarBusqueda();
  renderizarVistaActual();
});