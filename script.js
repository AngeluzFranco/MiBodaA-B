/**
 * ==========================================
 * WEDDING PAGE - JavaScript Functionality
 * Página de Confirmación de Boda
 * ==========================================
 */

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar todos los componentes
    initNavbar();
    initCarousel();
    initSmoothScroll();
    initScrollAnimations();
    initMobileMenu();
});

/**
 * ==========================================
 * NAVBAR - Funcionalidad de la barra de navegación
 * ==========================================
 */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Cambiar estilo del navbar al hacer scroll
    function handleScroll() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Actualizar enlace activo basado en la sección visible
        updateActiveLink();
    }
    
    // Actualizar enlace activo según la sección visible
    function updateActiveLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPosition = window.scrollY + window.innerHeight / 3;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }
    
    // Escuchar evento de scroll con throttle para mejor rendimiento
    let ticking = false;
    window.addEventListener('scroll', function() {
        if (!ticking) {
            window.requestAnimationFrame(function() {
                handleScroll();
                ticking = false;
            });
            ticking = true;
        }
    });
    
    // Ejecutar al cargar la página
    handleScroll();
}

/**
 * ==========================================
 * CARRUSEL - Carrusel automático de imágenes
 * ==========================================
 */
function initCarousel() {
    const slides = document.querySelectorAll('.carousel-slide');
    const indicators = document.querySelectorAll('.indicator');
    let currentSlide = 0;
    let autoPlayInterval;
    const slideInterval = 5000; // 4 segundos entre cada slide
    
    // Mostrar slide específico
    function showSlide(index) {
        // Remover clase active de todos los slides e indicadores
        slides.forEach(slide => slide.classList.remove('active'));
        indicators.forEach(indicator => indicator.classList.remove('active'));
        
        // Calcular índice válido (loop infinito)
        currentSlide = (index + slides.length) % slides.length;
        
        // Activar slide e indicador actual
        slides[currentSlide].classList.add('active');
        indicators[currentSlide].classList.add('active');
    }
    
    // Siguiente slide
    function nextSlide() {
        showSlide(currentSlide + 1);
    }
    
    // Slide anterior
    function prevSlide() {
        showSlide(currentSlide - 1);
    }
    
    // Iniciar autoplay
    function startAutoPlay() {
        autoPlayInterval = setInterval(nextSlide, slideInterval);
    }
    
    // Detener autoplay
    function stopAutoPlay() {
        clearInterval(autoPlayInterval);
    }
    
    // Reiniciar autoplay
    function resetAutoPlay() {
        stopAutoPlay();
        startAutoPlay();
    }
    
    // Agregar eventos a los indicadores
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', function() {
            showSlide(index);
            resetAutoPlay();
        });
    });
    
    // Pausar autoplay cuando el usuario interactúa con el carrusel
    const carousel = document.getElementById('carousel');
    if (carousel) {
        carousel.addEventListener('mouseenter', stopAutoPlay);
        carousel.addEventListener('mouseleave', startAutoPlay);
        
        // Soporte para touch en móviles
        let touchStartX = 0;
        let touchEndX = 0;
        
        carousel.addEventListener('touchstart', function(e) {
            touchStartX = e.changedTouches[0].screenX;
            stopAutoPlay();
        }, { passive: true });
        
        carousel.addEventListener('touchend', function(e) {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
            startAutoPlay();
        }, { passive: true });
        
        function handleSwipe() {
            const swipeThreshold = 50;
            const diff = touchStartX - touchEndX;
            
            if (Math.abs(diff) > swipeThreshold) {
                if (diff > 0) {
                    nextSlide(); // Swipe izquierda = siguiente
                } else {
                    prevSlide(); // Swipe derecha = anterior
                }
            }
        }
    }
    
    // Pausar cuando la pestaña no está visible (ahorro de recursos)
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            stopAutoPlay();
        } else {
            startAutoPlay();
        }
    });
    
    // Iniciar el autoplay
    startAutoPlay();
}

/**
 * ==========================================
 * SMOOTH SCROLL - Scroll suave entre secciones
 * ==========================================
 */
function initSmoothScroll() {
    // Seleccionar todos los enlaces que apuntan a IDs
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                // Calcular la posición considerando el navbar
                const navbarHeight = document.getElementById('navbar').offsetHeight;
                const targetPosition = targetElement.offsetTop - navbarHeight;
                
                // Scroll suave
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Cerrar menú móvil si está abierto
                const navMenu = document.getElementById('navMenu');
                const navToggle = document.getElementById('navToggle');
                if (navMenu && navMenu.classList.contains('active')) {
                    navMenu.classList.remove('active');
                    navToggle.classList.remove('active');
                    document.body.style.overflow = '';
                }
            }
        });
    });
}

/**
 * ==========================================
 * SCROLL ANIMATIONS - Animaciones al hacer scroll
 * ==========================================
 */
function initScrollAnimations() {
    // Elementos que se animarán al aparecer
    const animatedElements = document.querySelectorAll('.fade-in-up');
    
    // Opciones para el Intersection Observer
    const observerOptions = {
        root: null, // viewport
        rootMargin: '0px 0px -100px 0px', // Trigger un poco antes
        threshold: 0.1 // 10% visible
    };
    
    // Callback cuando el elemento entra en el viewport
    const observerCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Agregar clase para activar animación
                entry.target.classList.add('visible');
                
                // Dejar de observar una vez animado
                observer.unobserve(entry.target);
            }
        });
    };
    
    // Crear el observer
    const observer = new IntersectionObserver(observerCallback, observerOptions);
    
    // Observar cada elemento
    animatedElements.forEach(element => {
        observer.observe(element);
    });
    
    // Agregar delays escalonados a elementos en grupos
    const cards = document.querySelectorAll('.event-card, .dress-card');
    cards.forEach((card, index) => {
        card.style.transitionDelay = `${index * 0.2}s`;
    });
}

/**
 * ==========================================
 * MOBILE MENU - Menú hamburguesa para móvil
 * ==========================================
 */
function initMobileMenu() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            // Toggle clases activas
            this.classList.toggle('active');
            navMenu.classList.toggle('active');
            
            // Prevenir scroll del body cuando el menú está abierto
            if (navMenu.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });
        
        // Cerrar menú al hacer clic fuera
        document.addEventListener('click', function(e) {
            if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
        
        // Cerrar menú con la tecla Escape
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
}

/**
 * ==========================================
 * LAZY LOADING - Carga diferida de imágenes
 * ==========================================
 */
// Las imágenes ya tienen loading="lazy" en el HTML
// Esta función es para navegadores que no soportan lazy loading nativo
function initLazyLoading() {
    // Verificar si el navegador soporta lazy loading nativo
    if ('loading' in HTMLImageElement.prototype) {
        // El navegador soporta lazy loading nativo
        console.log('Lazy loading nativo soportado');
        return;
    }
    
    // Fallback para navegadores antiguos
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src || img.src;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });
    
    lazyImages.forEach(img => {
        imageObserver.observe(img);
    });
}

/**
 * ==========================================
 * UTILIDADES
 * ==========================================
 */

// Función throttle para optimizar eventos de scroll
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Función debounce para optimizar eventos de resize
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Detectar si es dispositivo móvil
function isMobile() {
    return window.innerWidth <= 768;
}

// Detectar si es dispositivo táctil
function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

/**
 * ==========================================
 * EFECTOS ADICIONALES
 * ==========================================
 */

// Efecto parallax suave en el hero (opcional, puede afectar rendimiento)
function initParallax() {
    if (isMobile()) return; // Desactivar en móviles para mejor rendimiento
    
    const heroSection = document.querySelector('.hero-section');
    
    window.addEventListener('scroll', throttle(function() {
        const scrolled = window.pageYOffset;
        const heroHeight = heroSection.offsetHeight;
        
        if (scrolled <= heroHeight) {
            const parallaxSpeed = 0.5;
            heroSection.style.transform = `translateY(${scrolled * parallaxSpeed}px)`;
        }
    }, 16)); // ~60fps
}

// Contador regresivo hasta la boda (opcional)
function initCountdown() {
    const weddingDate = new Date('2026-05-15T16:00:00'); // Fecha de la boda
    
    function updateCountdown() {
        const now = new Date();
        const diff = weddingDate - now;
        
        if (diff <= 0) {
            // La boda ya pasó o es hoy
            return;
        }
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        // Si existe un elemento de countdown, actualizarlo
        const countdownElement = document.getElementById('countdown');
        if (countdownElement) {
            countdownElement.innerHTML = `
                <div class="countdown-item"><span>${days}</span><label>Días</label></div>
                <div class="countdown-item"><span>${hours}</span><label>Horas</label></div>
                <div class="countdown-item"><span>${minutes}</span><label>Minutos</label></div>
                <div class="countdown-item"><span>${seconds}</span><label>Segundos</label></div>
            `;
        }
    }
    
    // Actualizar cada segundo
    setInterval(updateCountdown, 1000);
    updateCountdown();
}

// Precargar imágenes del carrusel para transiciones más suaves
function preloadCarouselImages() {
    const images = document.querySelectorAll('.carousel-slide img');
    images.forEach(img => {
        const preloadImg = new Image();
        preloadImg.src = img.src;
    });
}

// Llamar a la precarga de imágenes
window.addEventListener('load', preloadCarouselImages);

/**
 * ==========================================
 * ACCESIBILIDAD
 * ==========================================
 */

// Manejar navegación por teclado
document.addEventListener('keydown', function(e) {
    // Si se presiona Tab, agregar clase para mostrar focus visible
    if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
    }
});

// Remover clase cuando se hace clic con el mouse
document.addEventListener('mousedown', function() {
    document.body.classList.remove('keyboard-navigation');
});

// Log para confirmar que el script se cargó correctamente
console.log('🎊 Wedding page script loaded successfully!');
console.log('💍 Angel & María - 15 de Mayo, 2026');
