// REFERENCIAS DOM
const galleryRoot = document.getElementById('gallery-root');
const lightbox = document.getElementById('lightbox');
const sidebar = document.getElementById('info-sidebar');
const lbImg = document.getElementById('lb-img');
const lbLoader = document.getElementById('lb-loader');
const immersiveToast = document.getElementById('immersive-toast');
const viewerContainer = document.getElementById('viewer');
const filterContainer = document.getElementById('filter-container');

// VARIABLES GLOBALES
let itemsOriginales = []; // Guarda todas las obras
let itemsFiltrados = [];  // Guarda solo las que coinciden con el filtro
let currentIndex = 0;
let immersiveTimer;

// --- CARGAR DATOS DESDE JSON ---
async function cargarInventario() {
    try {
        const respuesta = await fetch('./data/obras.json');
        if (!respuesta.ok) throw new Error(`HTTP error! status: ${respuesta.status}`);
        
        itemsOriginales = await respuesta.json();
        
        if (itemsOriginales.length > 0) {
            itemsFiltrados = [...itemsOriginales]; // Al inicio, mostramos todo
            generarFiltros();
            renderGallery();
        } else {
            mostrarError("El archivo obras.json está vacío.");
        }
        
    } catch (error) {
        console.error("Error al cargar las obras:", error);
        mostrarError("No se pudo cargar el inventario de obras. Comprueba que obras.json existe.");
    }
}

function mostrarError(mensaje) {
    galleryRoot.style.columnCount = 1;
    galleryRoot.innerHTML = `
        <div class="text-center py-20 px-6">
            <p class="text-sm font-light tracking-widest uppercase text-red-500 mb-2">Aviso del Sistema</p>
            <p class="text-gray-500 max-w-lg mx-auto">${mensaje}</p>
        </div>
    `;
}

// --- SISTEMA DE FILTROS ---
function generarFiltros() {
    // Extraer las técnicas (types) únicas del JSON
    const tecnicasUnicas = [...new Set(itemsOriginales.map(item => item.type))];
    
    // Crear botón "Todos"
    let htmlFiltros = `<button onclick="aplicarFiltro('all', this)" class="filter-btn active text-black hover:text-black transition">Todas las Obras</button>`;
    
    // Crear un botón por cada técnica encontrada
    tecnicasUnicas.forEach(tecnica => {
        htmlFiltros += `<button onclick="aplicarFiltro('${tecnica}', this)" class="filter-btn hover:text-black transition">${tecnica}</button>`;
    });
    
    filterContainer.innerHTML = htmlFiltros;
}

window.aplicarFiltro = function(tipo, btnElement) {
    // Quitar clase activa a todos los botones
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active', 'text-black');
    });
    // Activar el botón seleccionado
    btnElement.classList.add('active', 'text-black');

    // Filtrar las obras
    if (tipo === 'all') {
        itemsFiltrados = [...itemsOriginales];
    } else {
        itemsFiltrados = itemsOriginales.filter(item => item.type === tipo);
    }

    // Volver a renderizar la galería
    renderGallery();
}

// --- VARIABLES ZOOM Y PANEO ---
let currentScale = 1;
let isPanning = false;
let startX = 0, startY = 0;
let translateX = 0, translateY = 0;

function resetZoom() {
    currentScale = 1;
    translateX = 0;
    translateY = 0;
    lbImg.style.transition = 'transform 0.3s ease';
    lbImg.style.transform = `translate(0px, 0px) scale(1)`;
    lbImg.classList.remove('zoomed');
}

// 1. RENDERIZAR GALERÍA (Ahora usa itemsFiltrados)
function renderGallery() {
    galleryRoot.innerHTML = '';
    
    if (itemsFiltrados.length === 0) {
        galleryRoot.innerHTML = `<p class="col-span-full text-center text-gray-400 mt-10">No hay obras en esta categoría.</p>`;
        return;
    }

    itemsFiltrados.forEach((data, index) => {
        const div = document.createElement('div');
        div.className = "masonry-item";
        
        div.innerHTML = `
            <img src="${data.img}" alt="${data.title}" loading="lazy" 
                 onload="this.parentElement.classList.add('loaded')"
                 onerror="this.parentElement.classList.add('loaded'); this.style.opacity='0.2'">
            <div class="item-overlay flex-col justify-end items-start text-left">
                <span class="text-white font-serif text-lg leading-tight mb-1">${data.title}</span>
                <span class="text-white/70 text-[9px] uppercase tracking-widest">${data.type}</span>
            </div>
        `;
        
        div.style.transitionDelay = `${(index % 10) * 0.05}s`;
        div.onclick = () => openLightbox(index);
        galleryRoot.appendChild(div);
    });
}

// 2. LÓGICA DEL LIGHTBOX (Ahora usa itemsFiltrados)
function openLightbox(index) {
    currentIndex = index;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    updateLightboxContent();
    resetImmersiveTimer();
    
    setTimeout(() => {
        immersiveToast.style.opacity = '1';
        setTimeout(() => { immersiveToast.style.opacity = '0'; }, 3000);
    }, 1000);
}

function updateLightboxContent() {
    const data = itemsFiltrados[currentIndex];
    
    resetZoom();
    
    lbLoader.style.display = 'block';
    lbImg.style.opacity = '0';
    
    const newImg = new Image();
    newImg.src = data.img;
    newImg.onload = () => {
        lbImg.src = newImg.src;
        lbLoader.style.display = 'none';
        lbImg.style.transition = 'opacity 0.4s ease, transform 0.3s ease';
        lbImg.style.opacity = '1';
    };
    newImg.onerror = () => {
        lbImg.src = '';
        lbLoader.style.display = 'none';
        lbImg.style.opacity = '0.2';
    };

    document.getElementById('lb-title').innerText = data.title;
    document.getElementById('lb-type').innerText = data.type;
    document.getElementById('lb-desc').innerText = data.desc;
    document.getElementById('lb-res').innerText = data.meta ? data.meta.res : 'N/A';
    document.getElementById('lb-proc').innerText = data.meta ? data.meta.process : 'N/A';
    document.getElementById('lb-print').innerText = data.meta ? data.meta.print : 'N/A';
    document.getElementById('lb-id').innerText = `ID: #${String(data.id).padStart(3, '0')}`;
    document.getElementById('lb-counter').innerText = `${String(currentIndex + 1).padStart(2, '0')} / ${itemsFiltrados.length}`;
}

window.navigate = function(direction) {
    currentIndex += direction;
    if (currentIndex < 0) currentIndex = itemsFiltrados.length - 1;
    if (currentIndex >= itemsFiltrados.length) currentIndex = 0;
    updateLightboxContent();
    resetImmersiveTimer();
}

window.closeLightbox = function() {
    lightbox.classList.remove('active');
    sidebar.classList.remove('open');
    document.getElementById('info-toggle').classList.remove('active');
    document.body.style.overflow = 'auto';
    clearTimeout(immersiveTimer);
    lightbox.classList.remove('immersive');
    resetZoom();
}

// 3. EVENTOS DE ZOOM Y PANEO
viewerContainer.addEventListener('wheel', (e) => {
    if (!lightbox.classList.contains('active')) return;
    e.preventDefault();

    const delta = e.deltaY * -0.003; 
    const newScale = Math.min(Math.max(1, currentScale + delta), 5); 

    if (newScale === 1) {
        resetZoom();
        return;
    }

    currentScale = newScale;
    lbImg.classList.add('zoomed');
    lbImg.style.transition = 'transform 0.1s ease-out';
    lbImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${currentScale})`;
}, { passive: false });

viewerContainer.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.lb-nav-btn') || e.target.closest('#info-sidebar') || e.target.closest('.top-tools')) return;

    if (currentScale <= 1 || !lightbox.classList.contains('active')) {
        if(window.innerWidth <= 768 && sidebar.classList.contains('open')) {
            toggleSidebar();
        }
        return;
    }
    e.preventDefault();
    isPanning = true;
    startX = e.clientX - translateX;
    startY = e.clientY - translateY;
    lbImg.style.transition = 'none'; 
});

window.addEventListener('pointermove', (e) => {
    if (!isPanning) return;
    e.preventDefault();
    translateX = e.clientX - startX;
    translateY = e.clientY - startY;
    lbImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${currentScale})`;
});

window.addEventListener('pointerup', () => { isPanning = false; });
window.addEventListener('pointercancel', () => { isPanning = false; });

viewerContainer.addEventListener('dblclick', (e) => {
    if (e.target.closest('.lb-nav-btn') || e.target.closest('#info-sidebar') || e.target.closest('.top-tools')) return;

    if (currentScale > 1) {
        resetZoom();
    } else {
        currentScale = 2.5; 
        lbImg.classList.add('zoomed');
        lbImg.style.transition = 'transform 0.3s ease';
        lbImg.style.transform = `translate(0px, 0px) scale(${currentScale})`;
    }
});

// 4. PANELES Y NAVEGACIÓN
window.toggleSidebar = function() {
    sidebar.classList.toggle('open');
    const btn = document.getElementById('info-toggle');
    btn.classList.toggle('active');
    resetImmersiveTimer();
}

window.showSection = function(sectionId) {
    document.getElementById('section-gallery').classList.add('hidden');
    document.getElementById('section-about').classList.add('hidden');
    
    document.getElementById('nav-gallery').classList.remove('active');
    document.getElementById('nav-about').classList.remove('active');
    
    const targetSection = document.getElementById(`section-${sectionId}`);
    targetSection.classList.remove('hidden');
    
    targetSection.classList.remove('section-fade');
    void targetSection.offsetWidth;
    targetSection.classList.add('section-fade');
    
    document.getElementById(`nav-${sectionId}`).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 5. MODO INMERSIVO
function resetImmersiveTimer() {
    lightbox.classList.remove('immersive');
    clearTimeout(immersiveTimer);
    
    if (sidebar.classList.contains('open') || isPanning) return;

    immersiveTimer = setTimeout(() => {
        if (lightbox.classList.contains('active')) {
            lightbox.classList.add('immersive');
        }
    }, 3000);
}

lightbox.addEventListener('mousemove', resetImmersiveTimer);
lightbox.addEventListener('touchstart', resetImmersiveTimer);

// 6. EVENTOS DE TECLADO Y SCROLL
window.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    resetImmersiveTimer();
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') navigate(1);
    if (e.key === 'ArrowLeft') navigate(-1);
    if (e.key === 'i' || e.key === 'I') toggleSidebar();
});

let lastScroll = 0;
window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    const navbar = document.getElementById('navbar');
    if (currentScroll > 100 && currentScroll > lastScroll) {
        navbar.style.transform = 'translateY(-100%)';
    } else {
        navbar.style.transform = 'translateY(0)';
    }
    lastScroll = currentScroll;
});

// Iniciar
cargarInventario();

