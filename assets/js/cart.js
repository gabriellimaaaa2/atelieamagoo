// ===== GERENCIAMENTO DO CARRINHO =====

const CartManager = {
    cart: [],
    isOpen: false,
    maxItems: 50,

    // Inicializar carrinho
    init() {
        this.loadCart();
        this.setupEventListeners();
        this.updateCartCount();
        this.updateCartDisplay();
    },

    // Carregar carrinho do localStorage
    loadCart() {
        const savedCart = DataManager.load('cart');
        if (savedCart && Array.isArray(savedCart)) {
            this.cart = savedCart;
        }
        AppState.cart = this.cart;
    },

    // Salvar carrinho no localStorage
    saveCart() {
        DataManager.save('cart', this.cart);
        AppState.cart = this.cart;
    },

    // Configurar event listeners
    setupEventListeners() {
        // Botão do carrinho
        const cartBtn = document.querySelector('.cart-btn');
        if (cartBtn) {
            cartBtn.addEventListener('click', () => this.toggleCart());
        }

        // Botão fechar carrinho
        const cartClose = document.querySelector('.cart-close');
        if (cartClose) {
            cartClose.addEventListener('click', () => this.closeCart());
        }

        // Overlay
        const overlay = document.querySelector('.overlay');
        if (overlay) {
            overlay.addEventListener('click', () => this.closeCart());
        }

        // Tecla ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.closeCart();
            }
        });
    },

    // Adicionar produto ao carrinho
    addToCart(productId, quantity = 1) {
        const product = ProductManager.getProductById(productId);
        if (!product) {
            Utils.showNotification('Produto não encontrado', 'error');
            return false;
        }

        // Verificar estoque
        if (product.stock < quantity) {
            Utils.showNotification('Estoque insuficiente', 'error');
            return false;
        }

        // Verificar limite máximo de itens
        const totalItems = this.getTotalItems();
        if (totalItems + quantity > this.maxItems) {
            Utils.showNotification(`Máximo de ${this.maxItems} itens no carrinho`, 'error');
            return false;
        }

        // Verificar se produto já existe no carrinho
        const existingItem = this.cart.find(item => item.productId === productId);
        
        if (existingItem) {
            // Verificar se a quantidade total não excede o estoque
            const newQuantity = existingItem.quantity + quantity;
            if (newQuantity > product.stock) {
                Utils.showNotification('Quantidade excede o estoque disponível', 'error');
                return false;
            }
            
            existingItem.quantity = newQuantity;
            existingItem.updatedAt = new Date().toISOString();
        } else {
            // Adicionar novo item
            const cartItem = {
                id: Utils.generateId(),
                productId: productId,
                name: product.name,
                price: product.price,
                originalPrice: product.originalPrice,
                image: product.image,
                quantity: quantity,
                addedAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            this.cart.push(cartItem);
        }

        // Salvar e atualizar interface
        this.saveCart();
        this.updateCartCount();
        this.updateCartDisplay();
        
        // Mostrar notificação
        Utils.showNotification(`${product.name} adicionado ao carrinho`, 'success');
        
        // Emitir evento
        EventManager.emit('cartUpdated', { action: 'add', productId, quantity });
        
        return true;
    },

    // Remover produto do carrinho
    removeFromCart(cartItemId) {
        const itemIndex = this.cart.findIndex(item => item.id === cartItemId);
        
        if (itemIndex === -1) {
            Utils.showNotification('Item não encontrado no carrinho', 'error');
            return false;
        }

        const removedItem = this.cart.splice(itemIndex, 1)[0];
        
        // Salvar e atualizar interface
        this.saveCart();
        this.updateCartCount();
        this.updateCartDisplay();
        
        // Mostrar notificação
        Utils.showNotification(`${removedItem.name} removido do carrinho`, 'info');
        
        // Emitir evento
        EventManager.emit('cartUpdated', { action: 'remove', item: removedItem });
        
        return true;
    },

    // Atualizar quantidade de um item
    updateQuantity(cartItemId, newQuantity) {
        const item = this.cart.find(item => item.id === cartItemId);
        
        if (!item) {
            Utils.showNotification('Item não encontrado no carrinho', 'error');
            return false;
        }

        const product = ProductManager.getProductById(item.productId);
        if (!product) {
            Utils.showNotification('Produto não encontrado', 'error');
            return false;
        }

        // Validar quantidade
        if (newQuantity < 1) {
            this.removeFromCart(cartItemId);
            return true;
        }

        if (newQuantity > product.stock) {
            Utils.showNotification('Quantidade excede o estoque disponível', 'error');
            return false;
        }

        // Atualizar quantidade
        item.quantity = newQuantity;
        item.updatedAt = new Date().toISOString();
        
        // Salvar e atualizar interface
        this.saveCart();
        this.updateCartCount();
        this.updateCartDisplay();
        
        // Emitir evento
        EventManager.emit('cartUpdated', { action: 'update', item, newQuantity });
        
        return true;
    },

    // Limpar carrinho
    clearCart() {
        this.cart = [];
        this.saveCart();
        this.updateCartCount();
        this.updateCartDisplay();
        
        Utils.showNotification('Carrinho limpo', 'info');
        EventManager.emit('cartUpdated', { action: 'clear' });
    },

    // Obter total de itens no carrinho
    getTotalItems() {
        return this.cart.reduce((total, item) => total + item.quantity, 0);
    },

    // Obter total do carrinho
    getCartTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    },

    // Obter total original (sem desconto)
    getOriginalTotal() {
        return this.cart.reduce((total, item) => {
            const price = item.originalPrice || item.price;
            return total + (price * item.quantity);
        }, 0);
    },

    // Obter desconto total
    getTotalDiscount() {
        return this.getOriginalTotal() - this.getCartTotal();
    },

    // Atualizar contador do carrinho
    updateCartCount() {
        const cartCount = document.querySelector('.cart-count');
        if (cartCount) {
            const totalItems = this.getTotalItems();
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    },

    // Atualizar exibição do carrinho
    updateCartDisplay() {
        const cartContent = document.getElementById('cartContent');
        const cartFooter = document.getElementById('cartFooter');
        
        if (!cartContent || !cartFooter) return;

        if (this.cart.length === 0) {
            cartContent.innerHTML = `
                <div class="cart-empty">
                    <i class="fas fa-shopping-bag"></i>
                    <p>Seu carrinho está vazio</p>
                    <button class="btn btn-primary" onclick="CartManager.closeCart()">
                        Continuar Comprando
                    </button>
                </div>
            `;
            cartFooter.style.display = 'none';
        } else {
            cartContent.innerHTML = this.renderCartItems();
            cartFooter.style.display = 'block';
            this.updateCartTotal();
        }
    },

    // Renderizar itens do carrinho
    renderCartItems() {
        return `
            <div class="cart-items">
                ${this.cart.map(item => this.renderCartItem(item)).join('')}
            </div>
            <div class="cart-actions">
                <button class="btn btn-outline btn-full" onclick="CartManager.clearCart()">
                    <i class="fas fa-trash"></i> Limpar Carrinho
                </button>
            </div>
        `;
    },

    // Renderizar item individual do carrinho
    renderCartItem(item) {
        const product = ProductManager.getProductById(item.productId);
        const maxQuantity = product ? product.stock : 10;

        return `
            <div class="cart-item" data-item-id="${item.id}">
                <div class="cart-item-image">
                    <i class="fas fa-gem"></i>
                </div>
                <div class="cart-item-info">
                    <h4 class="cart-item-name">${Utils.sanitizeHTML(item.name)}</h4>
                    <div class="cart-item-price">
                        <span class="price-current">${Utils.formatPrice(item.price)}</span>
                        ${item.originalPrice ? `<span class="price-old">${Utils.formatPrice(item.originalPrice)}</span>` : ''}
                    </div>
                    <div class="cart-item-controls">
                        <div class="quantity-controls">
                            <button class="quantity-btn" onclick="CartManager.updateQuantity('${item.id}', ${item.quantity - 1})">
                                <i class="fas fa-minus"></i>
                            </button>
                            <input type="number" 
                                   value="${item.quantity}" 
                                   min="1" 
                                   max="${maxQuantity}"
                                   onchange="CartManager.updateQuantity('${item.id}', parseInt(this.value))"
                                   class="quantity-input">
                            <button class="quantity-btn" onclick="CartManager.updateQuantity('${item.id}', ${item.quantity + 1})">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                        <button class="remove-btn" onclick="CartManager.removeFromCart('${item.id}')" title="Remover item">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="cart-item-total">
                    ${Utils.formatPrice(item.price * item.quantity)}
                </div>
            </div>
        `;
    },

    // Atualizar total do carrinho
    updateCartTotal() {
        const cartTotalElement = document.getElementById('cartTotal');
        if (cartTotalElement) {
            const total = this.getCartTotal();
            cartTotalElement.textContent = Utils.formatPrice(total).replace('R$ ', '');
        }
    },

    // Abrir/fechar carrinho
    toggleCart() {
        if (this.isOpen) {
            this.closeCart();
        } else {
            this.openCart();
        }
    },

    // Abrir carrinho
    openCart() {
        const cartSidebar = document.getElementById('cartSidebar');
        const overlay = document.getElementById('overlay');
        
        if (cartSidebar && overlay) {
            cartSidebar.classList.add('active');
            overlay.classList.add('active');
            this.isOpen = true;
            
            // Prevenir scroll do body
            document.body.style.overflow = 'hidden';
            
            // Atualizar exibição
            this.updateCartDisplay();
        }
    },

    // Fechar carrinho
    closeCart() {
        const cartSidebar = document.getElementById('cartSidebar');
        const overlay = document.getElementById('overlay');
        
        if (cartSidebar && overlay) {
            cartSidebar.classList.remove('active');
            overlay.classList.remove('active');
            this.isOpen = false;
            
            // Restaurar scroll do body
            document.body.style.overflow = '';
        }
    },

    // Ir para checkout
    goToCheckout() {
        if (this.cart.length === 0) {
            Utils.showNotification('Carrinho vazio', 'error');
            return;
        }

        // Verificar disponibilidade dos produtos
        const unavailableItems = this.validateCartItems();
        if (unavailableItems.length > 0) {
            this.showUnavailableItemsModal(unavailableItems);
            return;
        }

        // Fechar carrinho e abrir checkout
        this.closeCart();
        CheckoutManager.openCheckout();
    },

    // Validar itens do carrinho
    validateCartItems() {
        const unavailableItems = [];
        
        this.cart.forEach(item => {
            const product = ProductManager.getProductById(item.productId);
            
            if (!product) {
                unavailableItems.push({
                    ...item,
                    reason: 'Produto não encontrado'
                });
            } else if (product.stock < item.quantity) {
                unavailableItems.push({
                    ...item,
                    reason: `Estoque insuficiente (disponível: ${product.stock})`
                });
            }
        });
        
        return unavailableItems;
    },

    // Mostrar modal de itens indisponíveis
    showUnavailableItemsModal(unavailableItems) {
        const modal = document.createElement('div');
        modal.className = 'modal unavailable-items-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Itens Indisponíveis</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <p>Os seguintes itens não estão mais disponíveis:</p>
                    <div class="unavailable-items">
                        ${unavailableItems.map(item => `
                            <div class="unavailable-item">
                                <span class="item-name">${Utils.sanitizeHTML(item.name)}</span>
                                <span class="item-reason">${item.reason}</span>
                                <button class="btn btn-outline btn-sm" onclick="CartManager.removeFromCart('${item.id}')">
                                    Remover
                                </button>
                            </div>
                        `).join('')}
                    </div>
                    <div class="modal-actions">
                        <button class="btn btn-primary" onclick="this.closest('.modal').remove()">
                            Revisar Carrinho
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        modal.classList.add('active');
    },

    // Aplicar cupom de desconto
    applyCoupon(couponCode) {
        // Implementar lógica de cupons
        const validCoupons = {
            'BEMVINDO10': { discount: 10, type: 'percentage', description: '10% de desconto' },
            'FRETE20': { discount: 20, type: 'shipping', description: 'R$ 20 de desconto no frete' },
            'PRIMEIRA50': { discount: 50, type: 'fixed', description: 'R$ 50 de desconto' }
        };

        const coupon = validCoupons[couponCode.toUpperCase()];
        
        if (!coupon) {
            Utils.showNotification('Cupom inválido', 'error');
            return false;
        }

        // Aplicar cupom
        AppState.appliedCoupon = coupon;
        Utils.showNotification(`Cupom aplicado: ${coupon.description}`, 'success');
        
        // Atualizar totais
        this.updateCartTotal();
        
        return true;
    },

    // Remover cupom
    removeCoupon() {
        AppState.appliedCoupon = null;
        Utils.showNotification('Cupom removido', 'info');
        this.updateCartTotal();
    },

    // Calcular desconto do cupom
    getCouponDiscount() {
        const coupon = AppState.appliedCoupon;
        if (!coupon) return 0;

        const cartTotal = this.getCartTotal();

        switch (coupon.type) {
            case 'percentage':
                return cartTotal * (coupon.discount / 100);
            case 'fixed':
                return Math.min(coupon.discount, cartTotal);
            case 'shipping':
                return 0; // Desconto no frete será aplicado no checkout
            default:
                return 0;
        }
    },

    // Obter resumo do carrinho
    getCartSummary() {
        const subtotal = this.getCartTotal();
        const discount = this.getTotalDiscount();
        const couponDiscount = this.getCouponDiscount();
        const total = subtotal - couponDiscount;

        return {
            items: this.cart.length,
            quantity: this.getTotalItems(),
            subtotal,
            discount,
            couponDiscount,
            total,
            appliedCoupon: AppState.appliedCoupon
        };
    },

    // Exportar carrinho para checkout
    exportForCheckout() {
        return {
            items: this.cart.map(item => ({
                ...item,
                product: ProductManager.getProductById(item.productId)
            })),
            summary: this.getCartSummary()
        };
    }
};

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    CartManager.init();
});

// ===== EXPORTAR PARA ESCOPO GLOBAL =====
window.CartManager = CartManager;
