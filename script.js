// ===== CONFIGURAÇÕES GLOBAIS =====
const CONFIG = {
    siteName: 'Ateliê Âmago',
    siteDescription: 'Artesanato com alma',
    currency: 'R$',
    locale: 'pt-BR',
    productsPerPage: 12,
    maxCartItems: 50,
    shippingCalculatorAPI: 'https://viacep.com.br/ws/',
    paymentMethods: ['credit', 'pix', 'boleto'],
    animations: {
        duration: 300,
        easing: 'ease-in-out'
    }
};

// ===== ESTADO GLOBAL DA APLICAÇÃO =====
const AppState = {
    cart: JSON.parse(localStorage.getItem('atelie_cart')) || [],
    products: [],
    categories: [],
    currentPage: 1,
    currentFilter: 'todos',
    isLoading: false,
    user: JSON.parse(localStorage.getItem('atelie_user')) || null,
    settings: JSON.parse(localStorage.getItem('atelie_settings')) || {
        colors: {
            primary: '#8B4513',
            secondary: '#F5F5DC',
            accent: '#D2691E'
        },
        texts: {
            siteName: 'Ateliê Âmago',
            siteDescription: 'Artesanato com alma',
            heroTitle: 'Artesanato Único',
            heroSubtitle: 'Feito à Mão com Amor'
        }
    }
};

// ===== UTILITÁRIOS =====
const Utils = {
    // Formatar preço
    formatPrice: (price) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(price);
    },

    // Formatar data
    formatDate: (date) => {
        return new Intl.DateTimeFormat('pt-BR').format(new Date(date));
    },

    // Gerar ID único
    generateId: () => {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // Debounce para otimizar performance
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Validar CPF
    validateCPF: (cpf) => {
        cpf = cpf.replace(/[^\d]+/g, '');
        if (cpf.length !== 11 || !!cpf.match(/(\d)\1{10}/)) return false;
        
        const cpfArray = cpf.split('').map(el => +el);
        const rest = (count) => (cpfArray.slice(0, count-1)
            .reduce((soma, el, index) => (soma + el * (count-index)), 0) * 10) % 11 % 10;
        
        return rest(10) === cpfArray[9] && rest(11) === cpfArray[10];
    },

    // Validar CEP
    validateCEP: (cep) => {
        return /^[0-9]{5}-?[0-9]{3}$/.test(cep);
    },

    // Validar email
    validateEmail: (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    // Sanitizar HTML
    sanitizeHTML: (str) => {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    },

    // Scroll suave
    smoothScroll: (target) => {
        const element = document.querySelector(target);
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    },

    // Mostrar notificação
    showNotification: (message, type = 'info') => {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
};

// ===== GERENCIAMENTO DE DADOS =====
const DataManager = {
    // Salvar no localStorage
    save: (key, data) => {
        try {
            localStorage.setItem(`atelie_${key}`, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Erro ao salvar dados:', error);
            return false;
        }
    },

    // Carregar do localStorage
    load: (key) => {
        try {
            const data = localStorage.getItem(`atelie_${key}`);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            return null;
        }
    },

    // Remover do localStorage
    remove: (key) => {
        try {
            localStorage.removeItem(`atelie_${key}`);
            return true;
        } catch (error) {
            console.error('Erro ao remover dados:', error);
            return false;
        }
    },

    // Limpar todos os dados
    clear: () => {
        try {
            Object.keys(localStorage).forEach(key => {
                if (key.startsWith('atelie_')) {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch (error) {
            console.error('Erro ao limpar dados:', error);
            return false;
        }
    }
};

// ===== GERENCIAMENTO DE EVENTOS =====
const EventManager = {
    events: {},

    // Adicionar listener
    on: (event, callback) => {
        if (!EventManager.events[event]) {
            EventManager.events[event] = [];
        }
        EventManager.events[event].push(callback);
    },

    // Remover listener
    off: (event, callback) => {
        if (EventManager.events[event]) {
            EventManager.events[event] = EventManager.events[event].filter(cb => cb !== callback);
        }
    },

    // Disparar evento
    emit: (event, data) => {
        if (EventManager.events[event]) {
            EventManager.events[event].forEach(callback => callback(data));
        }
    }
};

// ===== INICIALIZAÇÃO DA APLICAÇÃO =====
class App {
    constructor() {
        this.init();
    }

    async init() {
        try {
            // Mostrar loading
            this.showLoading();

            // Inicializar componentes
            await this.initializeComponents();

            // Carregar dados
            await this.loadData();

            // Configurar eventos
            this.setupEventListeners();

            // Aplicar configurações personalizadas
            this.applyCustomSettings();

            // Esconder loading
            this.hideLoading();

            // Mostrar animações de entrada
            this.showEntryAnimations();

            console.log('✅ Ateliê Âmago carregado com sucesso!');
        } catch (error) {
            console.error('❌ Erro ao inicializar aplicação:', error);
            Utils.showNotification('Erro ao carregar a página. Tente recarregar.', 'error');
        }
    }

    showLoading() {
        const loading = document.createElement('div');
        loading.id = 'app-loading';
        loading.innerHTML = `
            <div class="loading-content">
                <div class="loading-spinner"></div>
                <p>Carregando ${CONFIG.siteName}...</p>
            </div>
        `;
        document.body.appendChild(loading);
    }

    hideLoading() {
        const loading = document.getElementById('app-loading');
        if (loading) {
            loading.classList.add('fade-out');
            setTimeout(() => loading.remove(), 500);
        }
    }

    async initializeComponents() {
        // Inicializar navegação
        this.initNavigation();
        
        // Inicializar modais
        this.initModals();
        
        // Inicializar formulários
        this.initForms();
        
        // Inicializar carrinho
        this.initCart();
    }

    async loadData() {
        // Carregar produtos
        await ProductManager.loadProducts();
        
        // Carregar categorias
        await CategoryManager.loadCategories();
        
        // Renderizar conteúdo inicial
        this.renderInitialContent();
    }

    renderInitialContent() {
        // Renderizar categorias
        CategoryManager.renderCategories();
        
        // Renderizar produtos
        ProductManager.renderProducts();
        
        // Atualizar contador do carrinho
        CartManager.updateCartCount();
    }

    setupEventListeners() {
        // Navegação
        this.setupNavigation();
        
        // Scroll
        this.setupScrollEffects();
        
        // Resize
        this.setupResizeHandler();
        
        // Formulários
        this.setupFormValidation();
    }

    setupNavigation() {
        // Menu mobile
        const menuToggle = document.querySelector('.menu-toggle');
        const navMobile = document.querySelector('.nav-mobile');
        
        if (menuToggle && navMobile) {
            menuToggle.addEventListener('click', () => {
                menuToggle.classList.toggle('active');
                navMobile.classList.toggle('active');
            });
        }

        // Links de navegação
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = link.getAttribute('href');
                Utils.smoothScroll(target);
                
                // Fechar menu mobile se estiver aberto
                if (navMobile && navMobile.classList.contains('active')) {
                    menuToggle.classList.remove('active');
                    navMobile.classList.remove('active');
                }
            });
        });

        // Destacar seção ativa na navegação
        this.setupActiveNavigation();
    }

    setupActiveNavigation() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${id}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, {
            threshold: 0.3,
            rootMargin: '-100px 0px -100px 0px'
        });

        sections.forEach(section => observer.observe(section));
    }

    setupScrollEffects() {
        let lastScrollY = window.scrollY;
        const header = document.querySelector('.header');

        window.addEventListener('scroll', Utils.debounce(() => {
            const currentScrollY = window.scrollY;

            // Header scroll effect
            if (header) {
                if (currentScrollY > 100) {
                    header.classList.add('scrolled');
                } else {
                    header.classList.remove('scrolled');
                }

                // Auto-hide header on scroll down
                if (currentScrollY > lastScrollY && currentScrollY > 200) {
                    header.style.transform = 'translateY(-100%)';
                } else {
                    header.style.transform = 'translateY(0)';
                }
            }

            lastScrollY = currentScrollY;
        }, 100));
    }

    setupResizeHandler() {
        window.addEventListener('resize', Utils.debounce(() => {
            // Reajustar layout se necessário
            this.handleResize();
        }, 250));
    }

    handleResize() {
        // Fechar menu mobile em telas grandes
        if (window.innerWidth >= 768) {
            const menuToggle = document.querySelector('.menu-toggle');
            const navMobile = document.querySelector('.nav-mobile');
            
            if (menuToggle && navMobile) {
                menuToggle.classList.remove('active');
                navMobile.classList.remove('active');
            }
        }

        // Reajustar grid de produtos
        ProductManager.adjustProductGrid();
    }

    initNavigation() {
        // Configurar navegação suave
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = link.getAttribute('href');
                Utils.smoothScroll(target);
            });
        });
    }

    initModals() {
        // Configurar fechamento de modais
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal') || e.target.classList.contains('modal-close')) {
                this.closeAllModals();
            }
        });

        // Fechar modal com ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
        document.querySelector('.overlay')?.classList.remove('active');
    }

    initForms() {
        // Configurar validação de formulários
        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', (e) => {
                if (!this.validateForm(form)) {
                    e.preventDefault();
                }
            });
        });
    }

    validateForm(form) {
        let isValid = true;
        const inputs = form.querySelectorAll('input[required], textarea[required]');

        inputs.forEach(input => {
            if (!input.value.trim()) {
                this.showFieldError(input, 'Este campo é obrigatório');
                isValid = false;
            } else {
                this.clearFieldError(input);
            }
        });

        return isValid;
    }

    showFieldError(input, message) {
        input.classList.add('error');
        
        let errorElement = input.parentNode.querySelector('.field-error');
        if (!errorElement) {
            errorElement = document.createElement('span');
            errorElement.className = 'field-error';
            input.parentNode.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
    }

    clearFieldError(input) {
        input.classList.remove('error');
        const errorElement = input.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    initCart() {
        // Configurar botão do carrinho
        const cartBtn = document.querySelector('.cart-btn');
        if (cartBtn) {
            cartBtn.addEventListener('click', () => {
                CartManager.toggleCart();
            });
        }

        // Configurar fechamento do carrinho
        const cartClose = document.querySelector('.cart-close');
        if (cartClose) {
            cartClose.addEventListener('click', () => {
                CartManager.closeCart();
            });
        }
    }

    setupFormValidation() {
        // Validação em tempo real
        document.querySelectorAll('input, textarea').forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
        });
    }

    validateField(input) {
        const value = input.value.trim();
        const type = input.type;
        const name = input.name;

        let isValid = true;
        let message = '';

        if (input.hasAttribute('required') && !value) {
            isValid = false;
            message = 'Este campo é obrigatório';
        } else if (type === 'email' && value && !Utils.validateEmail(value)) {
            isValid = false;
            message = 'Email inválido';
        } else if (name === 'cpf' && value && !Utils.validateCPF(value)) {
            isValid = false;
            message = 'CPF inválido';
        } else if (name === 'cep' && value && !Utils.validateCEP(value)) {
            isValid = false;
            message = 'CEP inválido';
        }

        if (!isValid) {
            this.showFieldError(input, message);
        } else {
            this.clearFieldError(input);
        }

        return isValid;
    }

    applyCustomSettings() {
        const settings = AppState.settings;

        // Aplicar cores personalizadas
        if (settings.colors) {
            document.documentElement.style.setProperty('--primary-color', settings.colors.primary);
            document.documentElement.style.setProperty('--secondary-color', settings.colors.secondary);
            document.documentElement.style.setProperty('--accent-color', settings.colors.accent);
        }

        // Aplicar textos personalizados
        if (settings.texts) {
            const logoText = document.querySelector('.logo-text');
            if (logoText && settings.texts.siteName) {
                logoText.textContent = settings.texts.siteName;
            }

            const logoSubtitle = document.querySelector('.logo-subtitle');
            if (logoSubtitle && settings.texts.siteDescription) {
                logoSubtitle.textContent = settings.texts.siteDescription;
            }

            const heroTitle = document.querySelector('.hero-title');
            if (heroTitle && settings.texts.heroTitle) {
                heroTitle.textContent = settings.texts.heroTitle;
            }

            const heroSubtitle = document.querySelector('.hero-subtitle');
            if (heroSubtitle && settings.texts.heroSubtitle) {
                heroSubtitle.textContent = settings.texts.heroSubtitle;
            }
        }
    }

    showEntryAnimations() {
        // Animar elementos na entrada
        const animatedElements = document.querySelectorAll('.hero-text, .hero-image, .section-header');
        
        animatedElements.forEach((element, index) => {
            setTimeout(() => {
                element.classList.add('animate-fade-in-up');
            }, index * 200);
        });
    }
}

// ===== FUNÇÕES GLOBAIS =====
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.querySelector('.overlay')?.classList.add('active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.querySelector('.overlay')?.classList.remove('active');
    }
}

function closeCart() {
    CartManager.closeCart();
}

function goToCheckout() {
    CartManager.goToCheckout();
}

function changeQuantity(change) {
    const quantityInput = document.getElementById('modalQuantity');
    if (quantityInput) {
        const currentValue = parseInt(quantityInput.value) || 1;
        const newValue = Math.max(1, Math.min(10, currentValue + change));
        quantityInput.value = newValue;
    }
}

function addToCartFromModal() {
    const productId = document.getElementById('productModal').dataset.productId;
    const quantity = parseInt(document.getElementById('modalQuantity').value) || 1;
    
    if (productId) {
        CartManager.addToCart(productId, quantity);
        closeModal('productModal');
    }
}

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    // Inicializar aplicação
    window.app = new App();
    
    // Configurar service worker para PWA (futuro)
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(console.error);
    }
});

// ===== TRATAMENTO DE ERROS GLOBAIS =====
window.addEventListener('error', (e) => {
    console.error('Erro global:', e.error);
    Utils.showNotification('Ocorreu um erro inesperado. Tente recarregar a página.', 'error');
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Promise rejeitada:', e.reason);
    Utils.showNotification('Erro de conexão. Verifique sua internet.', 'error');
});

// ===== EXPORTAR PARA ESCOPO GLOBAL =====
window.Utils = Utils;
window.DataManager = DataManager;
window.EventManager = EventManager;
window.AppState = AppState;
window.CONFIG = CONFIG;
