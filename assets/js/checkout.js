// ===== GERENCIAMENTO DO CHECKOUT =====

const CheckoutManager = {
    currentStep: 1,
    totalSteps: 4,
    orderData: {},
    shippingMethods: [],
    paymentMethods: [],

    // Inicializar checkout
    init() {
        this.setupPaymentMethods();
        this.setupShippingMethods();
    },

    // Configurar métodos de pagamento
    setupPaymentMethods() {
        this.paymentMethods = [
            {
                id: 'credit',
                name: 'Cartão de Crédito',
                icon: 'fas fa-credit-card',
                description: 'Visa, Mastercard, Elo',
                installments: true,
                fees: 0
            },
            {
                id: 'pix',
                name: 'PIX',
                icon: 'fas fa-qrcode',
                description: 'Pagamento instantâneo',
                installments: false,
                fees: 0,
                discount: 5 // 5% de desconto
            },
            {
                id: 'boleto',
                name: 'Boleto Bancário',
                icon: 'fas fa-barcode',
                description: 'Vencimento em 3 dias úteis',
                installments: false,
                fees: 0
            }
        ];
    },

    // Configurar métodos de envio
    setupShippingMethods() {
        this.shippingMethods = [
            {
                id: 'pac',
                name: 'PAC',
                description: 'Entrega em 8 a 12 dias úteis',
                price: 15.90,
                days: '8-12'
            },
            {
                id: 'sedex',
                name: 'SEDEX',
                description: 'Entrega em 3 a 5 dias úteis',
                price: 25.90,
                days: '3-5'
            },
            {
                id: 'express',
                name: 'Entrega Expressa',
                description: 'Entrega em 1 a 2 dias úteis',
                price: 35.90,
                days: '1-2'
            }
        ];
    },

    // Abrir checkout
    openCheckout() {
        const cartData = CartManager.exportForCheckout();
        
        if (cartData.items.length === 0) {
            Utils.showNotification('Carrinho vazio', 'error');
            return;
        }

        this.orderData = {
            items: cartData.items,
            summary: cartData.summary,
            customer: {},
            shipping: {},
            payment: {},
            createdAt: new Date().toISOString()
        };

        this.currentStep = 1;
        this.renderCheckout();
        
        const modal = document.getElementById('checkoutModal');
        if (modal) {
            modal.classList.add('active');
        }
    },

    // Renderizar checkout
    renderCheckout() {
        const checkoutContent = document.querySelector('.checkout-content');
        if (!checkoutContent) return;

        checkoutContent.innerHTML = `
            <div class="checkout-steps">
                ${this.renderSteps()}
            </div>
            <div class="checkout-main">
                <div class="checkout-form">
                    ${this.renderCurrentStep()}
                </div>
                <div class="checkout-summary">
                    ${this.renderOrderSummary()}
                </div>
            </div>
        `;
    },

    // Renderizar indicador de passos
    renderSteps() {
        const steps = [
            { number: 1, title: 'Dados Pessoais', icon: 'fas fa-user' },
            { number: 2, title: 'Endereço', icon: 'fas fa-map-marker-alt' },
            { number: 3, title: 'Entrega', icon: 'fas fa-truck' },
            { number: 4, title: 'Pagamento', icon: 'fas fa-credit-card' }
        ];

        return steps.map(step => `
            <div class="checkout-step ${step.number === this.currentStep ? 'active' : ''} ${step.number < this.currentStep ? 'completed' : ''}">
                <div class="step-icon">
                    <i class="${step.icon}"></i>
                </div>
                <div class="step-info">
                    <span class="step-number">${step.number}</span>
                    <span class="step-title">${step.title}</span>
                </div>
            </div>
        `).join('');
    },

    // Renderizar passo atual
    renderCurrentStep() {
        switch (this.currentStep) {
            case 1:
                return this.renderPersonalDataStep();
            case 2:
                return this.renderAddressStep();
            case 3:
                return this.renderShippingStep();
            case 4:
                return this.renderPaymentStep();
            default:
                return '';
        }
    },

    // Passo 1: Dados Pessoais
    renderPersonalDataStep() {
        return `
            <div class="checkout-step-content">
                <h3>Dados Pessoais</h3>
                <form id="personalDataForm" class="checkout-form-fields">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="firstName">Nome *</label>
                            <input type="text" id="firstName" name="firstName" required 
                                   value="${this.orderData.customer.firstName || ''}" 
                                   placeholder="Seu nome">
                        </div>
                        <div class="form-group">
                            <label for="lastName">Sobrenome *</label>
                            <input type="text" id="lastName" name="lastName" required 
                                   value="${this.orderData.customer.lastName || ''}" 
                                   placeholder="Seu sobrenome">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="email">E-mail *</label>
                            <input type="email" id="email" name="email" required 
                                   value="${this.orderData.customer.email || ''}" 
                                   placeholder="seu@email.com">
                        </div>
                        <div class="form-group">
                            <label for="phone">Telefone *</label>
                            <input type="tel" id="phone" name="phone" required 
                                   value="${this.orderData.customer.phone || ''}" 
                                   placeholder="(11) 99999-9999">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="cpf">CPF *</label>
                            <input type="text" id="cpf" name="cpf" required 
                                   value="${this.orderData.customer.cpf || ''}" 
                                   placeholder="000.000.000-00">
                        </div>
                        <div class="form-group">
                            <label for="birthDate">Data de Nascimento</label>
                            <input type="date" id="birthDate" name="birthDate" 
                                   value="${this.orderData.customer.birthDate || ''}">
                        </div>
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn btn-primary" onclick="CheckoutManager.nextStep()">
                            Continuar <i class="fas fa-arrow-right"></i>
                        </button>
                    </div>
                </form>
            </div>
        `;
    },

    // Passo 2: Endereço
    renderAddressStep() {
        return `
            <div class="checkout-step-content">
                <h3>Endereço de Entrega</h3>
                <form id="addressForm" class="checkout-form-fields">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="cep">CEP *</label>
                            <input type="text" id="cep" name="cep" required 
                                   value="${this.orderData.shipping.cep || ''}" 
                                   placeholder="00000-000"
                                   onblur="CheckoutManager.searchCEP(this.value)">
                        </div>
                        <div class="form-group">
                            <button type="button" class="btn btn-outline" onclick="CheckoutManager.searchCEP(document.getElementById('cep').value)">
                                <i class="fas fa-search"></i> Buscar CEP
                            </button>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="street">Rua *</label>
                            <input type="text" id="street" name="street" required 
                                   value="${this.orderData.shipping.street || ''}" 
                                   placeholder="Nome da rua">
                        </div>
                        <div class="form-group">
                            <label for="number">Número *</label>
                            <input type="text" id="number" name="number" required 
                                   value="${this.orderData.shipping.number || ''}" 
                                   placeholder="123">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="complement">Complemento</label>
                            <input type="text" id="complement" name="complement" 
                                   value="${this.orderData.shipping.complement || ''}" 
                                   placeholder="Apto, bloco, etc.">
                        </div>
                        <div class="form-group">
                            <label for="neighborhood">Bairro *</label>
                            <input type="text" id="neighborhood" name="neighborhood" required 
                                   value="${this.orderData.shipping.neighborhood || ''}" 
                                   placeholder="Nome do bairro">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="city">Cidade *</label>
                            <input type="text" id="city" name="city" required 
                                   value="${this.orderData.shipping.city || ''}" 
                                   placeholder="Nome da cidade">
                        </div>
                        <div class="form-group">
                            <label for="state">Estado *</label>
                            <select id="state" name="state" required>
                                <option value="">Selecione</option>
                                ${this.renderStateOptions()}
                            </select>
                        </div>
                    </div>
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="CheckoutManager.previousStep()">
                            <i class="fas fa-arrow-left"></i> Voltar
                        </button>
                        <button type="button" class="btn btn-primary" onclick="CheckoutManager.nextStep()">
                            Continuar <i class="fas fa-arrow-right"></i>
                        </button>
                    </div>
                </form>
            </div>
        `;
    },

    // Passo 3: Entrega
    renderShippingStep() {
        return `
            <div class="checkout-step-content">
                <h3>Método de Entrega</h3>
                <div class="shipping-methods">
                    ${this.shippingMethods.map(method => `
                        <div class="shipping-method ${this.orderData.shipping.method === method.id ? 'selected' : ''}" 
                             onclick="CheckoutManager.selectShippingMethod('${method.id}')">
                            <div class="method-info">
                                <h4>${method.name}</h4>
                                <p>${method.description}</p>
                                <span class="delivery-time">${method.days} dias úteis</span>
                            </div>
                            <div class="method-price">
                                ${Utils.formatPrice(method.price)}
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="CheckoutManager.previousStep()">
                        <i class="fas fa-arrow-left"></i> Voltar
                    </button>
                    <button type="button" class="btn btn-primary" onclick="CheckoutManager.nextStep()">
                        Continuar <i class="fas fa-arrow-right"></i>
                    </button>
                </div>
            </div>
        `;
    },

    // Passo 4: Pagamento
    renderPaymentStep() {
        return `
            <div class="checkout-step-content">
                <h3>Forma de Pagamento</h3>
                <div class="payment-methods">
                    ${this.paymentMethods.map(method => `
                        <div class="payment-method ${this.orderData.payment.method === method.id ? 'selected' : ''}" 
                             onclick="CheckoutManager.selectPaymentMethod('${method.id}')">
                            <div class="method-icon">
                                <i class="${method.icon}"></i>
                            </div>
                            <div class="method-info">
                                <h4>${method.name}</h4>
                                <p>${method.description}</p>
                                ${method.discount ? `<span class="discount-badge">${method.discount}% de desconto</span>` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div id="paymentDetails">
                    ${this.renderPaymentDetails()}
                </div>
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="CheckoutManager.previousStep()">
                        <i class="fas fa-arrow-left"></i> Voltar
                    </button>
                    <button type="button" class="btn btn-primary" onclick="CheckoutManager.finishOrder()">
                        <i class="fas fa-check"></i> Finalizar Pedido
                    </button>
                </div>
            </div>
        `;
    },

    // Renderizar detalhes do pagamento
    renderPaymentDetails() {
        const method = this.orderData.payment.method;
        
        switch (method) {
            case 'credit':
                return this.renderCreditCardForm();
            case 'pix':
                return this.renderPixDetails();
            case 'boleto':
                return this.renderBoletoDetails();
            default:
                return '<p>Selecione uma forma de pagamento</p>';
        }
    },

    // Formulário de cartão de crédito
    renderCreditCardForm() {
        return `
            <div class="payment-form">
                <h4>Dados do Cartão</h4>
                <form id="creditCardForm">
                    <div class="form-group">
                        <label for="cardNumber">Número do Cartão *</label>
                        <input type="text" id="cardNumber" name="cardNumber" required 
                               placeholder="0000 0000 0000 0000" maxlength="19">
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="cardName">Nome no Cartão *</label>
                            <input type="text" id="cardName" name="cardName" required 
                                   placeholder="Nome como está no cartão">
                        </div>
                        <div class="form-group">
                            <label for="cardExpiry">Validade *</label>
                            <input type="text" id="cardExpiry" name="cardExpiry" required 
                                   placeholder="MM/AA" maxlength="5">
                        </div>
                        <div class="form-group">
                            <label for="cardCVV">CVV *</label>
                            <input type="text" id="cardCVV" name="cardCVV" required 
                                   placeholder="123" maxlength="4">
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="installments">Parcelas</label>
                        <select id="installments" name="installments">
                            ${this.renderInstallmentOptions()}
                        </select>
                    </div>
                </form>
            </div>
        `;
    },

    // Detalhes do PIX
    renderPixDetails() {
        return `
            <div class="payment-details">
                <div class="pix-info">
                    <i class="fas fa-qrcode pix-icon"></i>
                    <h4>Pagamento via PIX</h4>
                    <p>Após confirmar o pedido, você receberá o QR Code e a chave PIX para pagamento.</p>
                    <div class="pix-benefits">
                        <div class="benefit">
                            <i class="fas fa-bolt"></i>
                            <span>Pagamento instantâneo</span>
                        </div>
                        <div class="benefit">
                            <i class="fas fa-percentage"></i>
                            <span>5% de desconto</span>
                        </div>
                        <div class="benefit">
                            <i class="fas fa-shield-alt"></i>
                            <span>100% seguro</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // Detalhes do boleto
    renderBoletoDetails() {
        return `
            <div class="payment-details">
                <div class="boleto-info">
                    <i class="fas fa-barcode boleto-icon"></i>
                    <h4>Boleto Bancário</h4>
                    <p>Após confirmar o pedido, você receberá o boleto para pagamento.</p>
                    <div class="boleto-details">
                        <div class="detail">
                            <i class="fas fa-calendar"></i>
                            <span>Vencimento em 3 dias úteis</span>
                        </div>
                        <div class="detail">
                            <i class="fas fa-university"></i>
                            <span>Pague em qualquer banco</span>
                        </div>
                        <div class="detail">
                            <i class="fas fa-mobile-alt"></i>
                            <span>Ou pelo app do seu banco</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // Renderizar resumo do pedido
    renderOrderSummary() {
        const summary = this.orderData.summary;
        const shippingMethod = this.shippingMethods.find(m => m.id === this.orderData.shipping.method);
        const shippingCost = shippingMethod ? shippingMethod.price : 0;
        const paymentMethod = this.paymentMethods.find(m => m.id === this.orderData.payment.method);
        const paymentDiscount = paymentMethod && paymentMethod.discount ? 
            (summary.total * paymentMethod.discount / 100) : 0;
        
        const finalTotal = summary.total + shippingCost - paymentDiscount;

        return `
            <div class="order-summary">
                <h3>Resumo do Pedido</h3>
                <div class="summary-items">
                    ${this.orderData.items.map(item => `
                        <div class="summary-item">
                            <span class="item-name">${Utils.sanitizeHTML(item.name)}</span>
                            <span class="item-quantity">x${item.quantity}</span>
                            <span class="item-price">${Utils.formatPrice(item.price * item.quantity)}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="summary-totals">
                    <div class="total-line">
                        <span>Subtotal (${summary.quantity} itens)</span>
                        <span>${Utils.formatPrice(summary.subtotal)}</span>
                    </div>
                    ${summary.discount > 0 ? `
                        <div class="total-line discount">
                            <span>Desconto nos produtos</span>
                            <span>-${Utils.formatPrice(summary.discount)}</span>
                        </div>
                    ` : ''}
                    ${summary.couponDiscount > 0 ? `
                        <div class="total-line discount">
                            <span>Cupom de desconto</span>
                            <span>-${Utils.formatPrice(summary.couponDiscount)}</span>
                        </div>
                    ` : ''}
                    ${shippingCost > 0 ? `
                        <div class="total-line">
                            <span>Frete</span>
                            <span>${Utils.formatPrice(shippingCost)}</span>
                        </div>
                    ` : ''}
                    ${paymentDiscount > 0 ? `
                        <div class="total-line discount">
                            <span>Desconto PIX</span>
                            <span>-${Utils.formatPrice(paymentDiscount)}</span>
                        </div>
                    ` : ''}
                    <div class="total-line final">
                        <span>Total</span>
                        <span>${Utils.formatPrice(finalTotal)}</span>
                    </div>
                </div>
            </div>
        `;
    },

    // Renderizar opções de estados
    renderStateOptions() {
        const states = [
            'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
            'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
            'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
        ];
        
        return states.map(state => 
            `<option value="${state}" ${this.orderData.shipping.state === state ? 'selected' : ''}>${state}</option>`
        ).join('');
    },

    // Renderizar opções de parcelas
    renderInstallmentOptions() {
        const total = this.orderData.summary.total;
        const maxInstallments = Math.min(12, Math.floor(total / 20)); // Mínimo R$ 20 por parcela
        
        let options = '<option value="1">1x sem juros</option>';
        
        for (let i = 2; i <= maxInstallments; i++) {
            const installmentValue = total / i;
            options += `<option value="${i}">${i}x de ${Utils.formatPrice(installmentValue)} sem juros</option>`;
        }
        
        return options;
    },

    // Próximo passo
    nextStep() {
        if (!this.validateCurrentStep()) {
            return;
        }
        
        this.saveCurrentStepData();
        
        if (this.currentStep < this.totalSteps) {
            this.currentStep++;
            this.renderCheckout();
        }
    },

    // Passo anterior
    previousStep() {
        if (this.currentStep > 1) {
            this.currentStep--;
            this.renderCheckout();
        }
    },

    // Validar passo atual
    validateCurrentStep() {
        switch (this.currentStep) {
            case 1:
                return this.validatePersonalData();
            case 2:
                return this.validateAddress();
            case 3:
                return this.validateShipping();
            case 4:
                return this.validatePayment();
            default:
                return true;
        }
    },

    // Validar dados pessoais
    validatePersonalData() {
        const form = document.getElementById('personalDataForm');
        if (!form) return false;

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Validações
        if (!data.firstName || !data.lastName) {
            Utils.showNotification('Nome e sobrenome são obrigatórios', 'error');
            return false;
        }

        if (!Utils.validateEmail(data.email)) {
            Utils.showNotification('E-mail inválido', 'error');
            return false;
        }

        if (!Utils.validateCPF(data.cpf)) {
            Utils.showNotification('CPF inválido', 'error');
            return false;
        }

        return true;
    },

    // Validar endereço
    validateAddress() {
        const form = document.getElementById('addressForm');
        if (!form) return false;

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Validações
        if (!Utils.validateCEP(data.cep)) {
            Utils.showNotification('CEP inválido', 'error');
            return false;
        }

        if (!data.street || !data.number || !data.neighborhood || !data.city || !data.state) {
            Utils.showNotification('Todos os campos obrigatórios devem ser preenchidos', 'error');
            return false;
        }

        return true;
    },

    // Validar entrega
    validateShipping() {
        if (!this.orderData.shipping.method) {
            Utils.showNotification('Selecione um método de entrega', 'error');
            return false;
        }
        return true;
    },

    // Validar pagamento
    validatePayment() {
        if (!this.orderData.payment.method) {
            Utils.showNotification('Selecione uma forma de pagamento', 'error');
            return false;
        }

        if (this.orderData.payment.method === 'credit') {
            return this.validateCreditCard();
        }

        return true;
    },

    // Validar cartão de crédito
    validateCreditCard() {
        const form = document.getElementById('creditCardForm');
        if (!form) return false;

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Validações básicas
        if (!data.cardNumber || !data.cardName || !data.cardExpiry || !data.cardCVV) {
            Utils.showNotification('Todos os dados do cartão são obrigatórios', 'error');
            return false;
        }

        // Validar número do cartão (Luhn algorithm)
        const cardNumber = data.cardNumber.replace(/\s/g, '');
        if (!this.validateCardNumber(cardNumber)) {
            Utils.showNotification('Número do cartão inválido', 'error');
            return false;
        }

        return true;
    },

    // Algoritmo de Luhn para validar cartão
    validateCardNumber(cardNumber) {
        let sum = 0;
        let isEven = false;
        
        for (let i = cardNumber.length - 1; i >= 0; i--) {
            let digit = parseInt(cardNumber.charAt(i));
            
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

    // Salvar dados do passo atual
    saveCurrentStepData() {
        switch (this.currentStep) {
            case 1:
                this.savePersonalData();
                break;
            case 2:
                this.saveAddressData();
                break;
            case 3:
                // Dados de entrega já salvos na seleção
                break;
            case 4:
                this.savePaymentData();
                break;
        }
    },

    // Salvar dados pessoais
    savePersonalData() {
        const form = document.getElementById('personalDataForm');
        if (!form) return;

        const formData = new FormData(form);
        this.orderData.customer = Object.fromEntries(formData);
    },

    // Salvar dados de endereço
    saveAddressData() {
        const form = document.getElementById('addressForm');
        if (!form) return;

        const formData = new FormData(form);
        Object.assign(this.orderData.shipping, Object.fromEntries(formData));
    },

    // Salvar dados de pagamento
    savePaymentData() {
        if (this.orderData.payment.method === 'credit') {
            const form = document.getElementById('creditCardForm');
            if (form) {
                const formData = new FormData(form);
                Object.assign(this.orderData.payment, Object.fromEntries(formData));
            }
        }
    },

    // Buscar CEP
    async searchCEP(cep) {
        if (!Utils.validateCEP(cep)) {
            Utils.showNotification('CEP inválido', 'error');
            return;
        }

        try {
            const cleanCEP = cep.replace(/\D/g, '');
            const response = await fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`);
            const data = await response.json();

            if (data.erro) {
                Utils.showNotification('CEP não encontrado', 'error');
                return;
            }

            // Preencher campos automaticamente
            document.getElementById('street').value = data.logradouro || '';
            document.getElementById('neighborhood').value = data.bairro || '';
            document.getElementById('city').value = data.localidade || '';
            document.getElementById('state').value = data.uf || '';

            Utils.showNotification('CEP encontrado!', 'success');
        } catch (error) {
            console.error('Erro ao buscar CEP:', error);
            Utils.showNotification('Erro ao buscar CEP', 'error');
        }
    },

    // Selecionar método de entrega
    selectShippingMethod(methodId) {
        this.orderData.shipping.method = methodId;
        
        // Atualizar interface
        document.querySelectorAll('.shipping-method').forEach(el => {
            el.classList.remove('selected');
        });
        
        document.querySelector(`[onclick="CheckoutManager.selectShippingMethod('${methodId}')"]`)
            ?.classList.add('selected');
        
        // Atualizar resumo
        const summaryElement = document.querySelector('.checkout-summary');
        if (summaryElement) {
            summaryElement.innerHTML = this.renderOrderSummary();
        }
    },

    // Selecionar método de pagamento
    selectPaymentMethod(methodId) {
        this.orderData.payment.method = methodId;
        
        // Atualizar interface
        document.querySelectorAll('.payment-method').forEach(el => {
            el.classList.remove('selected');
        });
        
        document.querySelector(`[onclick="CheckoutManager.selectPaymentMethod('${methodId}')"]`)
            ?.classList.add('selected');
        
        // Atualizar detalhes do pagamento
        const paymentDetails = document.getElementById('paymentDetails');
        if (paymentDetails) {
            paymentDetails.innerHTML = this.renderPaymentDetails();
        }
        
        // Atualizar resumo
        const summaryElement = document.querySelector('.checkout-summary');
        if (summaryElement) {
            summaryElement.innerHTML = this.renderOrderSummary();
        }
    },

    // Finalizar pedido
    async finishOrder() {
        if (!this.validateCurrentStep()) {
            return;
        }

        this.saveCurrentStepData();

        try {
            // Simular processamento do pedido
            Utils.showNotification('Processando pedido...', 'info');
            
            // Gerar ID do pedido
            const orderId = 'AM' + Date.now().toString().slice(-8);
            this.orderData.id = orderId;
            this.orderData.status = 'pending';
            this.orderData.completedAt = new Date().toISOString();

            // Salvar pedido
            const orders = DataManager.load('orders') || [];
            orders.push(this.orderData);
            DataManager.save('orders', orders);

            // Reduzir estoque dos produtos
            this.orderData.items.forEach(item => {
                ProductManager.reduceStock(item.productId, item.quantity);
            });

            // Limpar carrinho
            CartManager.clearCart();

            // Mostrar confirmação
            this.showOrderConfirmation(orderId);

        } catch (error) {
            console.error('Erro ao finalizar pedido:', error);
            Utils.showNotification('Erro ao processar pedido. Tente novamente.', 'error');
        }
    },

    // Mostrar confirmação do pedido
    showOrderConfirmation(orderId) {
        const modal = document.getElementById('checkoutModal');
        if (modal) {
            modal.querySelector('.checkout-content').innerHTML = `
                <div class="order-confirmation">
                    <div class="confirmation-icon">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <h2>Pedido Realizado com Sucesso!</h2>
                    <p class="order-number">Pedido #${orderId}</p>
                    <div class="confirmation-details">
                        <p>Obrigado por escolher o Ateliê Âmago!</p>
                        <p>Você receberá um e-mail com os detalhes do seu pedido e instruções para pagamento.</p>
                        ${this.orderData.payment.method === 'pix' ? 
                            '<p><strong>PIX:</strong> O QR Code será enviado por e-mail em instantes.</p>' : ''}
                        ${this.orderData.payment.method === 'boleto' ? 
                            '<p><strong>Boleto:</strong> O boleto será enviado por e-mail em instantes.</p>' : ''}
                    </div>
                    <div class="confirmation-actions">
                        <button class="btn btn-primary" onclick="CheckoutManager.closeCheckout()">
                            Continuar Comprando
                        </button>
                        <button class="btn btn-outline" onclick="CheckoutManager.viewOrder('${orderId}')">
                            Ver Detalhes do Pedido
                        </button>
                    </div>
                </div>
            `;
        }

        Utils.showNotification('Pedido realizado com sucesso!', 'success');
    },

    // Fechar checkout
    closeCheckout() {
        const modal = document.getElementById('checkoutModal');
        if (modal) {
            modal.classList.remove('active');
        }
        
        // Reset
        this.currentStep = 1;
        this.orderData = {};
    },

    // Ver detalhes do pedido
    viewOrder(orderId) {
        // Implementar visualização de pedidos
        Utils.showNotification('Funcionalidade em desenvolvimento', 'info');
        this.closeCheckout();
    }
};

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    CheckoutManager.init();
});

// ===== EXPORTAR PARA ESCOPO GLOBAL =====
window.CheckoutManager = CheckoutManager;
