// ===== UTILITÁRIOS ADICIONAIS =====

// Extensões para o objeto Utils já existente
Object.assign(Utils, {
    // Gerar slug a partir de texto
    generateSlug: (text) => {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '') // Remove acentos
            .replace(/[^a-z0-9\s-]/g, '') // Remove caracteres especiais
            .trim()
            .replace(/\s+/g, '-') // Substitui espaços por hífens
            .replace(/-+/g, '-'); // Remove hífens duplicados
    },

    // Capitalizar primeira letra
    capitalize: (str) => {
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    },

    // Truncar texto
    truncate: (text, length = 100, suffix = '...') => {
        if (text.length <= length) return text;
        return text.substring(0, length).trim() + suffix;
    },

    // Formatar número com separadores
    formatNumber: (number) => {
        return new Intl.NumberFormat('pt-BR').format(number);
    },

    // Calcular porcentagem
    calculatePercentage: (value, total) => {
        if (total === 0) return 0;
        return Math.round((value / total) * 100);
    },

    // Gerar cor aleatória
    generateRandomColor: () => {
        const colors = [
            '#8B4513', '#D2691E', '#F4A460', '#DEB887', '#CD853F',
            '#A0522D', '#B8860B', '#DAA520', '#FFD700', '#FFA500'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    },

    // Validar URL
    validateURL: (url) => {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    },

    // Validar número de telefone brasileiro
    validatePhone: (phone) => {
        const cleanPhone = phone.replace(/\D/g, '');
        return /^(\d{10}|\d{11})$/.test(cleanPhone);
    },

    // Formatar telefone
    formatPhone: (phone) => {
        const cleanPhone = phone.replace(/\D/g, '');
        
        if (cleanPhone.length === 10) {
            return cleanPhone.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
        } else if (cleanPhone.length === 11) {
            return cleanPhone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
        }
        
        return phone;
    },

    // Formatar CPF
    formatCPF: (cpf) => {
        const cleanCPF = cpf.replace(/\D/g, '');
        return cleanCPF.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    },

    // Formatar CEP
    formatCEP: (cep) => {
        const cleanCEP = cep.replace(/\D/g, '');
        return cleanCEP.replace(/(\d{5})(\d{3})/, '$1-$2');
    },

    // Gerar senha aleatória
    generatePassword: (length = 12) => {
        const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
        let password = '';
        
        for (let i = 0; i < length; i++) {
            password += charset.charAt(Math.floor(Math.random() * charset.length));
        }
        
        return password;
    },

    // Copiar texto para clipboard
    copyToClipboard: async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            Utils.showNotification('Texto copiado para a área de transferência', 'success');
            return true;
        } catch (error) {
            console.error('Erro ao copiar texto:', error);
            Utils.showNotification('Erro ao copiar texto', 'error');
            return false;
        }
    },

    // Detectar dispositivo móvel
    isMobile: () => {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    },

    // Detectar modo escuro do sistema
    isDarkMode: () => {
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    },

    // Converter arquivo para base64
    fileToBase64: (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    },

    // Redimensionar imagem
    resizeImage: (file, maxWidth = 800, maxHeight = 600, quality = 0.8) => {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = () => {
                // Calcular novas dimensões
                let { width, height } = img;
                
                if (width > height) {
                    if (width > maxWidth) {
                        height = (height * maxWidth) / width;
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width = (width * maxHeight) / height;
                        height = maxHeight;
                    }
                }
                
                canvas.width = width;
                canvas.height = height;
                
                // Desenhar imagem redimensionada
                ctx.drawImage(img, 0, 0, width, height);
                
                // Converter para blob
                canvas.toBlob(resolve, 'image/jpeg', quality);
            };
            
            img.src = URL.createObjectURL(file);
        });
    },

    // Calcular distância entre duas coordenadas
    calculateDistance: (lat1, lon1, lat2, lon2) => {
        const R = 6371; // Raio da Terra em km
        const dLat = Utils.toRadians(lat2 - lat1);
        const dLon = Utils.toRadians(lon2 - lon1);
        
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(Utils.toRadians(lat1)) * Math.cos(Utils.toRadians(lat2)) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    },

    // Converter graus para radianos
    toRadians: (degrees) => {
        return degrees * (Math.PI / 180);
    },

    // Obter localização do usuário
    getCurrentLocation: () => {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocalização não suportada'));
                return;
            }
            
            navigator.geolocation.getCurrentPosition(
                position => resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                }),
                error => reject(error),
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000
                }
            );
        });
    },

    // Criar elemento DOM
    createElement: (tag, attributes = {}, children = []) => {
        const element = document.createElement(tag);
        
        // Adicionar atributos
        Object.entries(attributes).forEach(([key, value]) => {
            if (key === 'className') {
                element.className = value;
            } else if (key === 'innerHTML') {
                element.innerHTML = value;
            } else if (key === 'textContent') {
                element.textContent = value;
            } else {
                element.setAttribute(key, value);
            }
        });
        
        // Adicionar filhos
        children.forEach(child => {
            if (typeof child === 'string') {
                element.appendChild(document.createTextNode(child));
            } else if (child instanceof Node) {
                element.appendChild(child);
            }
        });
        
        return element;
    },

    // Animar número (contador)
    animateNumber: (element, start, end, duration = 1000) => {
        const startTime = performance.now();
        const difference = end - start;
        
        const step = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function (ease-out)
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(start + (difference * easeOut));
            
            element.textContent = current;
            
            if (progress < 1) {
                requestAnimationFrame(step);
            }
        };
        
        requestAnimationFrame(step);
    },

    // Lazy loading de imagens
    setupLazyLoading: (selector = 'img[data-src]') => {
        const images = document.querySelectorAll(selector);
        
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    observer.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    },

    // Throttle function
    throttle: (func, limit) => {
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
    },

    // Detectar suporte a WebP
    supportsWebP: () => {
        return new Promise((resolve) => {
            const webP = new Image();
            webP.onload = webP.onerror = () => {
                resolve(webP.height === 2);
            };
            webP.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
        });
    },

    // Gerar QR Code (usando API externa)
    generateQRCode: async (text, size = 200) => {
        try {
            const response = await fetch(`https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}`);
            return response.url;
        } catch (error) {
            console.error('Erro ao gerar QR Code:', error);
            return null;
        }
    },

    // Converter RGB para HEX
    rgbToHex: (r, g, b) => {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    },

    // Converter HEX para RGB
    hexToRgb: (hex) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    },

    // Calcular luminância de uma cor
    getLuminance: (hex) => {
        const rgb = Utils.hexToRgb(hex);
        if (!rgb) return 0;
        
        const { r, g, b } = rgb;
        const [rs, gs, bs] = [r, g, b].map(c => {
            c = c / 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        });
        
        return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
    },

    // Verificar se uma cor é clara ou escura
    isLightColor: (hex) => {
        return Utils.getLuminance(hex) > 0.5;
    },

    // Gerar cor contrastante
    getContrastColor: (hex) => {
        return Utils.isLightColor(hex) ? '#000000' : '#FFFFFF';
    },

    // Escapar caracteres especiais para regex
    escapeRegex: (string) => {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    },

    // Remover tags HTML
    stripHTML: (html) => {
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    },

    // Converter bytes para formato legível
    formatBytes: (bytes, decimals = 2) => {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    },

    // Verificar se string é JSON válido
    isValidJSON: (str) => {
        try {
            JSON.parse(str);
            return true;
        } catch {
            return false;
        }
    },

    // Gerar hash simples de string
    simpleHash: (str) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return hash;
    },

    // Aguardar um tempo específico
    sleep: (ms) => {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    // Retry function com backoff exponencial
    retry: async (fn, maxAttempts = 3, delay = 1000) => {
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                return await fn();
            } catch (error) {
                if (attempt === maxAttempts) {
                    throw error;
                }
                
                const backoffDelay = delay * Math.pow(2, attempt - 1);
                await Utils.sleep(backoffDelay);
            }
        }
    },

    // Verificar se elemento está visível na viewport
    isElementVisible: (element) => {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    },

    // Scroll para elemento com offset
    scrollToElement: (element, offset = 0) => {
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;
        
        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
    }
});

// ===== EXTENSÕES PARA ARRAYS =====
if (!Array.prototype.chunk) {
    Array.prototype.chunk = function(size) {
        const chunks = [];
        for (let i = 0; i < this.length; i += size) {
            chunks.push(this.slice(i, i + size));
        }
        return chunks;
    };
}

if (!Array.prototype.unique) {
    Array.prototype.unique = function() {
        return [...new Set(this)];
    };
}

if (!Array.prototype.shuffle) {
    Array.prototype.shuffle = function() {
        const array = [...this];
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    };
}

// ===== EXTENSÕES PARA STRINGS =====
if (!String.prototype.toTitleCase) {
    String.prototype.toTitleCase = function() {
        return this.replace(/\w\S*/g, (txt) => {
            return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
        });
    };
}

if (!String.prototype.removeAccents) {
    String.prototype.removeAccents = function() {
        return this.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    };
}

// ===== POLYFILLS =====

// Polyfill para Object.fromEntries (IE não suporta)
if (!Object.fromEntries) {
    Object.fromEntries = function(iterable) {
        return [...iterable].reduce((obj, [key, val]) => {
            obj[key] = val;
            return obj;
        }, {});
    };
}

// Polyfill para Array.flat (IE não suporta)
if (!Array.prototype.flat) {
    Array.prototype.flat = function(depth = 1) {
        const flatten = (arr, currentDepth) => {
            return currentDepth > 0 ? arr.reduce((acc, val) => {
                if (Array.isArray(val)) {
                    acc.push(...flatten(val, currentDepth - 1));
                } else {
                    acc.push(val);
                }
                return acc;
            }, []) : arr.slice();
        };
        
        return flatten(this, depth);
    };
}

// ===== EXPORTAR PARA ESCOPO GLOBAL =====
window.Utils = Utils;
