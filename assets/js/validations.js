// ===== VALIDAÇÕES AVANÇADAS =====

const Validations = {
    // Validar CPF
    validateCPF: (cpf) => {
        cpf = cpf.replace(/\D/g, '');
        
        if (cpf.length !== 11) return false;
        if (/^(\d)\1{10}$/.test(cpf)) return false;
        
        let sum = 0;
        for (let i = 0; i < 9; i++) {
            sum += parseInt(cpf.charAt(i)) * (10 - i);
        }
        
        let remainder = 11 - (sum % 11);
        if (remainder === 10 || remainder === 11) remainder = 0;
        if (remainder !== parseInt(cpf.charAt(9))) return false;
        
        sum = 0;
        for (let i = 0; i < 10; i++) {
            sum += parseInt(cpf.charAt(i)) * (11 - i);
        }
        
        remainder = 11 - (sum % 11);
        if (remainder === 10 || remainder === 11) remainder = 0;
        
        return remainder === parseInt(cpf.charAt(10));
    },

    // Validar CEP
    validateCEP: (cep) => {
        cep = cep.replace(/\D/g, '');
        return /^[0-9]{8}$/.test(cep);
    },

    // Validar cartão de crédito (algoritmo de Luhn)
    validateCreditCard: (number) => {
        number = number.replace(/\D/g, '');
        
        if (number.length < 13 || number.length > 19) return false;
        
        let sum = 0;
        let isEven = false;
        
        for (let i = number.length - 1; i >= 0; i--) {
            let digit = parseInt(number.charAt(i));
            
            if (isEven) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }
            
            sum += digit;
            isEven = !isEven;
        }
        
        return sum % 10 === 0;
    },

    // Detectar bandeira do cartão
    detectCardBrand: (number) => {
        number = number.replace(/\D/g, '');
        
        const patterns = {
            visa: /^4/,
            mastercard: /^5[1-5]/,
            amex: /^3[47]/,
            discover: /^6(?:011|5)/,
            diners: /^3[0689]/,
            jcb: /^35/,
            elo: /^(4011|4312|4389|4514|4573|6277|6362|6363|6504|6505|6516|6550)/
        };
        
        for (const [brand, pattern] of Object.entries(patterns)) {
            if (pattern.test(number)) {
                return brand;
            }
        }
        
        return 'unknown';
    },

    // Validar CVV
    validateCVV: (cvv, cardBrand = '') => {
        cvv = cvv.replace(/\D/g, '');
        
        if (cardBrand === 'amex') {
            return /^[0-9]{4}$/.test(cvv);
        } else {
            return /^[0-9]{3}$/.test(cvv);
        }
    },

    // Validar data de validade do cartão
    validateCardExpiry: (month, year) => {
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth() + 1;
        
        month = parseInt(month);
        year = parseInt(year);
        
        if (month < 1 || month > 12) return false;
        if (year < currentYear) return false;
        if (year === currentYear && month < currentMonth) return false;
        
        return true;
    },

    // Validar e-mail
    validateEmail: (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // Validar telefone brasileiro
    validatePhone: (phone) => {
        const cleanPhone = phone.replace(/\D/g, '');
        return /^(\d{10}|\d{11})$/.test(cleanPhone);
    },

    // Validar senha forte
    validatePassword: (password) => {
        const minLength = 8;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
        
        return {
            isValid: password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers,
            requirements: {
                minLength: password.length >= minLength,
                hasUpperCase,
                hasLowerCase,
                hasNumbers,
                hasSpecialChar
            }
        };
    },

    // Validar nome completo
    validateFullName: (name) => {
        const trimmedName = name.trim();
        const nameParts = trimmedName.split(' ').filter(part => part.length > 0);
        
        return {
            isValid: nameParts.length >= 2 && nameParts.every(part => part.length >= 2),
            firstName: nameParts[0] || '',
            lastName: nameParts.slice(1).join(' ') || ''
        };
    },

    // Validar idade mínima
    validateAge: (birthDate, minAge = 18) => {
        const today = new Date();
        const birth = new Date(birthDate);
        const age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        
        return age >= minAge;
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

    // Sanitizar entrada de texto
    sanitizeInput: (input) => {
        return input
            .trim()
            .replace(/[<>]/g, '') // Remove caracteres perigosos
            .substring(0, 1000); // Limita tamanho
    },

    // Validar formato de arquivo
    validateFileType: (file, allowedTypes = []) => {
        if (!file) return false;
        
        const fileType = file.type.toLowerCase();
        const fileName = file.name.toLowerCase();
        
        return allowedTypes.some(type => {
            if (type.includes('/')) {
                return fileType === type;
            } else {
                return fileName.endsWith(`.${type}`);
            }
        });
    },

    // Validar tamanho de arquivo
    validateFileSize: (file, maxSizeMB = 5) => {
        if (!file) return false;
        
        const maxSizeBytes = maxSizeMB * 1024 * 1024;
        return file.size <= maxSizeBytes;
    },

    // Validar coordenadas geográficas
    validateCoordinates: (lat, lng) => {
        const latitude = parseFloat(lat);
        const longitude = parseFloat(lng);
        
        return !isNaN(latitude) && !isNaN(longitude) &&
               latitude >= -90 && latitude <= 90 &&
               longitude >= -180 && longitude <= 180;
    },

    // Validar código de rastreamento
    validateTrackingCode: (code) => {
        // Formato genérico para códigos de rastreamento
        return /^[A-Z]{2}[0-9]{9}[A-Z]{2}$/.test(code.toUpperCase());
    },

    // Validar CNPJ
    validateCNPJ: (cnpj) => {
        cnpj = cnpj.replace(/\D/g, '');
        
        if (cnpj.length !== 14) return false;
        if (/^(\d)\1{13}$/.test(cnpj)) return false;
        
        let sum = 0;
        let weight = 2;
        
        for (let i = 11; i >= 0; i--) {
            sum += parseInt(cnpj.charAt(i)) * weight;
            weight = weight === 9 ? 2 : weight + 1;
        }
        
        let remainder = sum % 11;
        let digit1 = remainder < 2 ? 0 : 11 - remainder;
        
        if (digit1 !== parseInt(cnpj.charAt(12))) return false;
        
        sum = 0;
        weight = 2;
        
        for (let i = 12; i >= 0; i--) {
            sum += parseInt(cnpj.charAt(i)) * weight;
            weight = weight === 9 ? 2 : weight + 1;
        }
        
        remainder = sum % 11;
        let digit2 = remainder < 2 ? 0 : 11 - remainder;
        
        return digit2 === parseInt(cnpj.charAt(13));
    },

    // Validar código promocional
    validatePromoCode: (code) => {
        return /^[A-Z0-9]{4,20}$/.test(code.toUpperCase());
    },

    // Validar quantidade de produto
    validateQuantity: (quantity, maxQuantity = 999) => {
        const qty = parseInt(quantity);
        return !isNaN(qty) && qty > 0 && qty <= maxQuantity;
    },

    // Validar preço
    validatePrice: (price) => {
        const numPrice = parseFloat(price);
        return !isNaN(numPrice) && numPrice > 0 && numPrice <= 999999.99;
    },

    // Validar data
    validateDate: (date, minDate = null, maxDate = null) => {
        const dateObj = new Date(date);
        
        if (isNaN(dateObj.getTime())) return false;
        
        if (minDate && dateObj < new Date(minDate)) return false;
        if (maxDate && dateObj > new Date(maxDate)) return false;
        
        return true;
    },

    // Validar horário
    validateTime: (time) => {
        return /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time);
    },

    // Validar cor hexadecimal
    validateHexColor: (color) => {
        return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
    },

    // Validar número de série
    validateSerialNumber: (serial) => {
        return /^[A-Z0-9]{8,20}$/.test(serial.toUpperCase());
    },

    // Validar código de barras
    validateBarcode: (barcode) => {
        return /^[0-9]{8,14}$/.test(barcode);
    },

    // Validar IP
    validateIP: (ip) => {
        const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        const ipv6Regex = /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
        
        return ipv4Regex.test(ip) || ipv6Regex.test(ip);
    },

    // Validar MAC Address
    validateMACAddress: (mac) => {
        return /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/.test(mac);
    },

    // Validar UUID
    validateUUID: (uuid) => {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
    },

    // Validar JSON
    validateJSON: (jsonString) => {
        try {
            JSON.parse(jsonString);
            return true;
        } catch {
            return false;
        }
    },

    // Validar base64
    validateBase64: (str) => {
        try {
            return btoa(atob(str)) === str;
        } catch {
            return false;
        }
    },

    // Validar regex
    validateRegex: (pattern) => {
        try {
            new RegExp(pattern);
            return true;
        } catch {
            return false;
        }
    },

    // Validar força da senha com score
    getPasswordStrength: (password) => {
        let score = 0;
        const feedback = [];
        
        // Comprimento
        if (password.length >= 8) score += 1;
        else feedback.push('Use pelo menos 8 caracteres');
        
        if (password.length >= 12) score += 1;
        
        // Caracteres
        if (/[a-z]/.test(password)) score += 1;
        else feedback.push('Adicione letras minúsculas');
        
        if (/[A-Z]/.test(password)) score += 1;
        else feedback.push('Adicione letras maiúsculas');
        
        if (/[0-9]/.test(password)) score += 1;
        else feedback.push('Adicione números');
        
        if (/[^A-Za-z0-9]/.test(password)) score += 1;
        else feedback.push('Adicione símbolos especiais');
        
        // Padrões comuns
        if (!/(.)\1{2,}/.test(password)) score += 1;
        else feedback.push('Evite repetir caracteres');
        
        if (!/123|abc|qwe|password|admin/i.test(password)) score += 1;
        else feedback.push('Evite sequências comuns');
        
        const strength = ['Muito Fraca', 'Fraca', 'Regular', 'Boa', 'Forte', 'Muito Forte'];
        const strengthIndex = Math.min(Math.floor(score / 1.5), 5);
        
        return {
            score,
            strength: strength[strengthIndex],
            feedback
        };
    }
};

// ===== FORMATADORES =====

const Formatters = {
    // Formatar CPF
    formatCPF: (cpf) => {
        cpf = cpf.replace(/\D/g, '');
        return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    },

    // Formatar CNPJ
    formatCNPJ: (cnpj) => {
        cnpj = cnpj.replace(/\D/g, '');
        return cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
    },

    // Formatar CEP
    formatCEP: (cep) => {
        cep = cep.replace(/\D/g, '');
        return cep.replace(/(\d{5})(\d{3})/, '$1-$2');
    },

    // Formatar telefone
    formatPhone: (phone) => {
        phone = phone.replace(/\D/g, '');
        
        if (phone.length === 10) {
            return phone.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
        } else if (phone.length === 11) {
            return phone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
        }
        
        return phone;
    },

    // Formatar cartão de crédito
    formatCreditCard: (number) => {
        number = number.replace(/\D/g, '');
        return number.replace(/(\d{4})(?=\d)/g, '$1 ');
    },

    // Formatar moeda
    formatCurrency: (value, currency = 'BRL') => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: currency
        }).format(value);
    },

    // Formatar número
    formatNumber: (value, decimals = 0) => {
        return new Intl.NumberFormat('pt-BR', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(value);
    },

    // Formatar porcentagem
    formatPercentage: (value, decimals = 1) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'percent',
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(value / 100);
    },

    // Formatar data
    formatDate: (date, format = 'short') => {
        const dateObj = new Date(date);
        
        const formats = {
            short: { day: '2-digit', month: '2-digit', year: 'numeric' },
            long: { day: '2-digit', month: 'long', year: 'numeric' },
            medium: { day: '2-digit', month: 'short', year: 'numeric' }
        };
        
        return new Intl.DateTimeFormat('pt-BR', formats[format]).format(dateObj);
    },

    // Formatar horário
    formatTime: (date) => {
        return new Intl.DateTimeFormat('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(date));
    },

    // Formatar bytes
    formatBytes: (bytes, decimals = 2) => {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    },

    // Formatar duração
    formatDuration: (seconds) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        
        if (hours > 0) {
            return `${hours}h ${minutes}m ${secs}s`;
        } else if (minutes > 0) {
            return `${minutes}m ${secs}s`;
        } else {
            return `${secs}s`;
        }
    },

    // Formatar nome próprio
    formatProperName: (name) => {
        return name.toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
    },

    // Formatar slug
    formatSlug: (text) => {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-');
    },

    // Formatar código de rastreamento
    formatTrackingCode: (code) => {
        code = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
        return code.replace(/(.{2})(.{9})(.{2})/, '$1 $2 $3');
    }
};

// ===== MÁSCARAS DE INPUT =====

const InputMasks = {
    // Aplicar máscara de CPF
    applyCPFMask: (input) => {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = value.substring(0, 11);
            value = value.replace(/(\d{3})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
            e.target.value = value;
        });
    },

    // Aplicar máscara de CNPJ
    applyCNPJMask: (input) => {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = value.substring(0, 14);
            value = value.replace(/(\d{2})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d)/, '$1/$2');
            value = value.replace(/(\d{4})(\d{1,2})$/, '$1-$2');
            e.target.value = value;
        });
    },

    // Aplicar máscara de CEP
    applyCEPMask: (input) => {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = value.substring(0, 8);
            value = value.replace(/(\d{5})(\d)/, '$1-$2');
            e.target.value = value;
        });
    },

    // Aplicar máscara de telefone
    applyPhoneMask: (input) => {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = value.substring(0, 11);
            
            if (value.length <= 10) {
                value = value.replace(/(\d{2})(\d)/, '($1) $2');
                value = value.replace(/(\d{4})(\d)/, '$1-$2');
            } else {
                value = value.replace(/(\d{2})(\d)/, '($1) $2');
                value = value.replace(/(\d{5})(\d)/, '$1-$2');
            }
            
            e.target.value = value;
        });
    },

    // Aplicar máscara de cartão de crédito
    applyCreditCardMask: (input) => {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = value.substring(0, 16);
            value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
            e.target.value = value;
        });
    },

    // Aplicar máscara de moeda
    applyCurrencyMask: (input) => {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = (parseInt(value) / 100).toFixed(2);
            value = value.replace('.', ',');
            value = value.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
            e.target.value = 'R$ ' + value;
        });
    },

    // Aplicar máscara personalizada
    applyCustomMask: (input, mask) => {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            let maskedValue = '';
            let valueIndex = 0;
            
            for (let i = 0; i < mask.length && valueIndex < value.length; i++) {
                if (mask[i] === '#') {
                    maskedValue += value[valueIndex];
                    valueIndex++;
                } else {
                    maskedValue += mask[i];
                }
            }
            
            e.target.value = maskedValue;
        });
    }
};

// ===== EXPORTAR PARA ESCOPO GLOBAL =====
window.Validations = Validations;
window.Formatters = Formatters;
window.InputMasks = InputMasks;
