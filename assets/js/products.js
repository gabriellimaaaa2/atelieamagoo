// ===== GERENCIAMENTO DE PRODUTOS =====

const ProductManager = {
    products: [],
    categories: [],
    currentFilter: 'todos',
    currentPage: 1,
    productsPerPage: 12,
    isLoading: false,

    // Inicializar produtos
    async loadProducts() {
        try {
            this.isLoading = true;
            
            // Carregar produtos do localStorage ou criar produtos demo
            const savedProducts = DataManager.load('products');
            
            if (savedProducts && savedProducts.length > 0) {
                this.products = savedProducts;
            } else {
                this.products = this.generateDemoProducts();
                DataManager.save('products', this.products);
            }
            
            this.isLoading = false;
            return this.products;
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
            this.isLoading = false;
            return [];
        }
    },

    // Gerar 80 produtos de demonstração
    generateDemoProducts() {
        const categories = ['pulseiras', 'colares', 'cordoes', 'brincos', 'aneis'];
        const materials = ['Couro', 'Macramê', 'Miçangas', 'Pedras Naturais', 'Fios Encerados', 'Cristais', 'Madeira', 'Metal'];
        const colors = ['Natural', 'Marrom', 'Bege', 'Dourado', 'Prateado', 'Colorido', 'Preto', 'Branco'];
        
        const products = [];
        
        for (let i = 1; i <= 80; i++) {
            const category = categories[Math.floor(Math.random() * categories.length)];
            const material = materials[Math.floor(Math.random() * materials.length)];
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            const basePrice = Math.floor(Math.random() * 150) + 25; // R$ 25 a R$ 175
            const hasPromotion = Math.random() < 0.3; // 30% chance de promoção
            const discount = hasPromotion ? Math.floor(Math.random() * 30) + 10 : 0; // 10% a 40% desconto
            const finalPrice = hasPromotion ? basePrice * (1 - discount / 100) : basePrice;
            
            const product = {
                id: Utils.generateId(),
                name: this.generateProductName(category, material, color),
                description: this.generateProductDescription(category, material),
                category: category,
                price: finalPrice,
                originalPrice: hasPromotion ? basePrice : null,
                discount: discount,
                image: `/assets/img/products/product-${i}.jpg`,
                images: [
                    `/assets/img/products/product-${i}.jpg`,
                    `/assets/img/products/product-${i}-2.jpg`,
                    `/assets/img/products/product-${i}-3.jpg`
                ],
                stock: Math.floor(Math.random() * 20) + 1,
                material: material,
                color: color,
                size: this.generateSize(category),
                weight: Math.floor(Math.random() * 50) + 10, // 10g a 60g
                featured: Math.random() < 0.2, // 20% são produtos em destaque
                new: Math.random() < 0.15, // 15% são produtos novos
                bestseller: Math.random() < 0.1, // 10% são mais vendidos
                rating: (Math.random() * 2 + 3).toFixed(1), // 3.0 a 5.0
                reviews: Math.floor(Math.random() * 50),
                tags: this.generateTags(category, material, color),
                createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            products.push(product);
        }
        
        return products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    // Gerar nome do produto
    generateProductName(category, material, color) {
        const names = {
            pulseiras: [
                'Pulseira Artesanal', 'Pulseira Boho', 'Pulseira Étnica', 'Pulseira Minimalista',
                'Pulseira Vintage', 'Pulseira Tribal', 'Pulseira Zen', 'Pulseira Hippie'
            ],
            colares: [
                'Colar Artesanal', 'Colar Boho', 'Colar Étnico', 'Colar Minimalista',
                'Colar Vintage', 'Colar Tribal', 'Colar Zen', 'Colar Hippie'
            ],
            cordoes: [
                'Cordão Artesanal', 'Cordão Masculino', 'Cordão Étnico', 'Cordão Surf',
                'Cordão Vintage', 'Cordão Tribal', 'Cordão Zen', 'Cordão Hippie'
            ],
            brincos: [
                'Brincos Artesanais', 'Brincos Boho', 'Brincos Étnicos', 'Brincos Minimalistas',
                'Brincos Vintage', 'Brincos Tribais', 'Brincos Zen', 'Brincos Hippie'
            ],
            aneis: [
                'Anel Artesanal', 'Anel Boho', 'Anel Étnico', 'Anel Minimalista',
                'Anel Vintage', 'Anel Tribal', 'Anel Zen', 'Anel Hippie'
            ]
        };
        
        const baseName = names[category][Math.floor(Math.random() * names[category].length)];
        return `${baseName} ${material} ${color}`;
    },

    // Gerar descrição do produto
    generateProductDescription(category, material) {
        const descriptions = [
            `Peça única feita à mão com ${material.toLowerCase()}, perfeita para quem busca autenticidade e estilo.`,
            `Artesanato exclusivo confeccionado com ${material.toLowerCase()}, ideal para complementar seu visual com personalidade.`,
            `Criação artesanal em ${material.toLowerCase()}, combinando tradição e modernidade em uma peça especial.`,
            `Produto artesanal único em ${material.toLowerCase()}, desenvolvido com técnicas tradicionais e muito carinho.`,
            `Peça exclusiva feita à mão com ${material.toLowerCase()}, trazendo a essência do artesanato brasileiro.`
        ];
        
        return descriptions[Math.floor(Math.random() * descriptions.length)];
    },

    // Gerar tamanho baseado na categoria
    generateSize(category) {
        const sizes = {
            pulseiras: ['P (16cm)', 'M (18cm)', 'G (20cm)', 'Ajustável'],
            colares: ['40cm', '45cm', '50cm', '60cm', 'Ajustável'],
            cordoes: ['50cm', '60cm', '70cm', '80cm'],
            brincos: ['2cm', '3cm', '4cm', '5cm'],
            aneis: ['14', '16', '18', '20', '22', 'Ajustável']
        };
        
        const categorySize = sizes[category] || ['Único'];
        return categorySize[Math.floor(Math.random() * categorySize.length)];
    },

    // Gerar tags do produto
    generateTags(category, material, color) {
        const baseTags = ['artesanal', 'feito à mão', 'único', 'brasileiro'];
        const categoryTags = {
            pulseiras: ['pulseira', 'acessório', 'pulso'],
            colares: ['colar', 'acessório', 'pescoço'],
            cordoes: ['cordão', 'masculino', 'surf'],
            brincos: ['brincos', 'feminino', 'orelha'],
            aneis: ['anel', 'dedo', 'joia']
        };
        
        return [
            ...baseTags,
            ...(categoryTags[category] || []),
            material.toLowerCase(),
            color.toLowerCase()
        ];
    },

    // Renderizar produtos na página
    renderProducts(filter = 'todos', page = 1) {
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;

        this.currentFilter = filter;
        this.currentPage = page;

        // Filtrar produtos
        let filteredProducts = this.products;
        if (filter !== 'todos') {
            filteredProducts = this.products.filter(product => product.category === filter);
        }

        // Paginação
        const startIndex = (page - 1) * this.productsPerPage;
        const endIndex = startIndex + this.productsPerPage;
        const productsToShow = filteredProducts.slice(0, endIndex);

        // Limpar grid
        productsGrid.innerHTML = '';

        // Renderizar produtos
        productsToShow.forEach((product, index) => {
            const productCard = this.createProductCard(product);
            productsGrid.appendChild(productCard);
            
            // Animar entrada
            setTimeout(() => {
                productCard.classList.add('animate-fade-in-up');
            }, index * 50);
        });

        // Atualizar botão "Ver Mais"
        this.updateLoadMoreButton(filteredProducts.length, endIndex);

        // Atualizar filtros ativos
        this.updateActiveFilter(filter);
    },

    // Criar card do produto
    createProductCard(product) {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.dataset.productId = product.id;

        const badges = [];
        if (product.new) badges.push('<span class="product-badge badge-new">Novo</span>');
        if (product.bestseller) badges.push('<span class="product-badge badge-bestseller">Mais Vendido</span>');
        if (product.featured) badges.push('<span class="product-badge badge-featured">Destaque</span>');
        if (product.discount > 0) badges.push(`<span class="product-badge badge-discount">-${product.discount}%</span>`);

        card.innerHTML = `
            <div class="product-image" onclick="ProductManager.openProductModal('${product.id}')">
                <i class="fas fa-gem"></i>
                <div class="product-badges">
                    ${badges.join('')}
                </div>
            </div>
            <div class="product-content">
                <h3 class="product-name">${Utils.sanitizeHTML(product.name)}</h3>
                <p class="product-description">${Utils.sanitizeHTML(product.description)}</p>
                <div class="product-price">
                    <span class="price-current">${Utils.formatPrice(product.price)}</span>
                    ${product.originalPrice ? `<span class="price-old">${Utils.formatPrice(product.originalPrice)}</span>` : ''}
                </div>
                <div class="product-info">
                    <span class="product-material"><i class="fas fa-tag"></i> ${product.material}</span>
                    <span class="product-stock ${product.stock <= 4 ? 'low-stock' : ''}">
                        <i class="fas fa-box"></i> ${product.stock <= 4 ? 'Últimas unidades' : 'Em estoque'}
                    </span>
                </div>
                <div class="product-rating">
                    ${this.generateStars(product.rating)}
                    <span class="rating-text">${product.rating} (${product.reviews} avaliações)</span>
                </div>
                <div class="product-actions">
                    <button class="btn-add-cart" onclick="CartManager.addToCart('${product.id}', 1)">
                        <i class="fas fa-shopping-cart"></i> Adicionar
                    </button>
                    <button class="btn-quick-view" onclick="ProductManager.openProductModal('${product.id}')" title="Visualização rápida">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </div>
        `;

        return card;
    },

    // Gerar estrelas de avaliação
    generateStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

        let stars = '';
        
        // Estrelas cheias
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star"></i>';
        }
        
        // Meia estrela
        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        }
        
        // Estrelas vazias
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star"></i>';
        }

        return `<div class="product-stars">${stars}</div>`;
    },

    // Atualizar botão "Ver Mais"
    updateLoadMoreButton(totalProducts, currentlyShowing) {
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (!loadMoreBtn) return;

        if (currentlyShowing >= totalProducts) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.style.display = 'block';
            loadMoreBtn.onclick = () => {
                this.renderProducts(this.currentFilter, this.currentPage + 1);
            };
        }
    },

    // Atualizar filtro ativo
    updateActiveFilter(filter) {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.category === filter) {
                btn.classList.add('active');
            }
        });
    },

    // Abrir modal do produto
    openProductModal(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        const modal = document.getElementById('productModal');
        if (!modal) return;

        // Preencher dados do modal
        document.getElementById('modalProductName').textContent = product.name;
        document.getElementById('modalProductDescription').textContent = product.description;
        document.getElementById('modalProductPrice').textContent = Utils.formatPrice(product.price).replace('R$ ', '');
        
        const modalProductImage = document.getElementById('modalProductImage');
        modalProductImage.src = product.image;
        modalProductImage.alt = product.name;

        // Preço original se houver desconto
        const oldPriceElement = document.getElementById('modalProductOldPrice');
        if (product.originalPrice) {
            oldPriceElement.textContent = Utils.formatPrice(product.originalPrice);
            oldPriceElement.style.display = 'inline';
        } else {
            oldPriceElement.style.display = 'none';
        }

        // Resetar quantidade
        document.getElementById('modalQuantity').value = 1;

        // Armazenar ID do produto no modal
        modal.dataset.productId = productId;

        // Abrir modal
        modal.classList.add('active');
    },

    // Buscar produtos
    searchProducts(query) {
        if (!query.trim()) {
            this.renderProducts(this.currentFilter);
            return;
        }

        const searchTerms = query.toLowerCase().split(' ');
        const filteredProducts = this.products.filter(product => {
            const searchText = `${product.name} ${product.description} ${product.tags.join(' ')}`.toLowerCase();
            return searchTerms.every(term => searchText.includes(term));
        });

        this.renderSearchResults(filteredProducts, query);
    },

    // Renderizar resultados da busca
    renderSearchResults(products, query) {
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;

        // Limpar grid
        productsGrid.innerHTML = '';

        if (products.length === 0) {
            productsGrid.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <h3>Nenhum produto encontrado</h3>
                    <p>Não encontramos produtos para "${Utils.sanitizeHTML(query)}"</p>
                    <button class="btn btn-primary" onclick="ProductManager.renderProducts('todos')">
                        Ver Todos os Produtos
                    </button>
                </div>
            `;
            return;
        }

        // Renderizar produtos encontrados
        products.forEach((product, index) => {
            const productCard = this.createProductCard(product);
            productsGrid.appendChild(productCard);
            
            setTimeout(() => {
                productCard.classList.add('animate-fade-in-up');
            }, index * 50);
        });

        // Esconder botão "Ver Mais"
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.style.display = 'none';
        }
    },

    // Obter produto por ID
    getProductById(id) {
        return this.products.find(product => product.id === id);
    },

    // Atualizar estoque do produto
    updateStock(productId, newStock) {
        const product = this.getProductById(productId);
        if (product) {
            product.stock = newStock;
            DataManager.save('products', this.products);
            
            // Emitir evento de atualização
            EventManager.emit('stockUpdated', { productId, newStock });
            
            return true;
        }
        return false;
    },

    // Reduzir estoque após compra
    reduceStock(productId, quantity) {
        const product = this.getProductById(productId);
        if (product && product.stock >= quantity) {
            product.stock -= quantity;
            DataManager.save('products', this.products);
            
            // Verificar estoque baixo
            if (product.stock <= 4) {
                EventManager.emit('lowStock', { product, stock: product.stock });
            }
            
            return true;
        }
        return false;
    },

    // Ajustar grid de produtos no resize
    adjustProductGrid() {
        // Reajustar layout se necessário
        const productsGrid = document.getElementById('productsGrid');
        if (productsGrid) {
            // Forçar recálculo do layout
            productsGrid.style.display = 'none';
            productsGrid.offsetHeight; // Trigger reflow
            productsGrid.style.display = 'grid';
        }
    },

    // Configurar filtros de produtos
    setupProductFilters() {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.dataset.category;
                this.renderProducts(category, 1);
            });
        });
    },

    // Configurar busca de produtos
    setupProductSearch() {
        const searchBtn = document.querySelector('.search-btn');
        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                this.showSearchModal();
            });
        }
    },

    // Mostrar modal de busca
    showSearchModal() {
        const searchModal = document.createElement('div');
        searchModal.className = 'modal search-modal';
        searchModal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Buscar Produtos</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="search-form">
                        <input type="text" id="searchInput" placeholder="Digite o que você procura..." autofocus>
                        <button class="btn btn-primary" onclick="ProductManager.performSearch()">
                            <i class="fas fa-search"></i> Buscar
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(searchModal);
        searchModal.classList.add('active');
        
        // Buscar ao pressionar Enter
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performSearch();
            }
        });
    },

    // Executar busca
    performSearch() {
        const searchInput = document.getElementById('searchInput');
        const query = searchInput ? searchInput.value.trim() : '';
        
        if (query) {
            this.searchProducts(query);
            
            // Fechar modal de busca
            document.querySelector('.search-modal')?.remove();
            
            // Scroll para produtos
            Utils.smoothScroll('#produtos');
        }
    }
};

// ===== GERENCIAMENTO DE CATEGORIAS =====
const CategoryManager = {
    categories: [],

    // Carregar categorias
    async loadCategories() {
        try {
            const savedCategories = DataManager.load('categories');
            
            if (savedCategories && savedCategories.length > 0) {
                this.categories = savedCategories;
            } else {
                this.categories = this.generateDemoCategories();
                DataManager.save('categories', this.categories);
            }
            
            return this.categories;
        } catch (error) {
            console.error('Erro ao carregar categorias:', error);
            return [];
        }
    },

    // Gerar categorias de demonstração
    generateDemoCategories() {
        return [
            {
                id: 'pulseiras',
                name: 'Pulseiras',
                description: 'Pulseiras artesanais únicas para todos os estilos',
                icon: 'fas fa-circle',
                image: '/assets/img/categories/pulseiras.jpg',
                productCount: 0,
                featured: true
            },
            {
                id: 'colares',
                name: 'Colares',
                description: 'Colares exclusivos feitos à mão com materiais naturais',
                icon: 'fas fa-circle',
                image: '/assets/img/categories/colares.jpg',
                productCount: 0,
                featured: true
            },
            {
                id: 'cordoes',
                name: 'Cordões',
                description: 'Cordões masculinos e femininos com design autêntico',
                icon: 'fas fa-circle',
                image: '/assets/img/categories/cordoes.jpg',
                productCount: 0,
                featured: true
            },
            {
                id: 'brincos',
                name: 'Brincos',
                description: 'Brincos artesanais que complementam qualquer visual',
                icon: 'fas fa-circle',
                image: '/assets/img/categories/brincos.jpg',
                productCount: 0,
                featured: true
            },
            {
                id: 'aneis',
                name: 'Anéis',
                description: 'Anéis únicos criados com técnicas tradicionais',
                icon: 'fas fa-circle',
                image: '/assets/img/categories/aneis.jpg',
                productCount: 0,
                featured: false
            }
        ];
    },

    // Renderizar categorias
    renderCategories() {
        const categoriesGrid = document.getElementById('categoriesGrid');
        if (!categoriesGrid) return;

        // Atualizar contagem de produtos por categoria
        this.updateProductCounts();

        // Limpar grid
        categoriesGrid.innerHTML = '';

        // Renderizar apenas categorias em destaque
        const featuredCategories = this.categories.filter(cat => cat.featured);

        featuredCategories.forEach((category, index) => {
            const categoryCard = this.createCategoryCard(category);
            categoriesGrid.appendChild(categoryCard);
            
            // Animar entrada
            setTimeout(() => {
                categoryCard.classList.add('animate-fade-in-up');
            }, index * 100);
        });
    },

    // Criar card da categoria
    createCategoryCard(category) {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.dataset.categoryId = category.id;

        card.innerHTML = `
            <div class="category-image">
                <i class="${category.icon}"></i>
            </div>
            <div class="category-content">
                <h3 class="category-name">${Utils.sanitizeHTML(category.name)}</h3>
                <p class="category-description">${Utils.sanitizeHTML(category.description)}</p>
                <div class="category-count">
                    <span>${category.productCount} produtos</span>
                </div>
            </div>
        `;

        // Adicionar evento de clique
        card.addEventListener('click', () => {
            ProductManager.renderProducts(category.id, 1);
            Utils.smoothScroll('#produtos');
        });

        return card;
    },

    // Atualizar contagem de produtos por categoria
    updateProductCounts() {
        this.categories.forEach(category => {
            category.productCount = ProductManager.products.filter(
                product => product.category === category.id
            ).length;
        });
    },

    // Obter categoria por ID
    getCategoryById(id) {
        return this.categories.find(category => category.id === id);
    }
};

// ===== INICIALIZAÇÃO DOS FILTROS =====
document.addEventListener('DOMContentLoaded', () => {
    // Configurar filtros de produtos
    ProductManager.setupProductFilters();
    
    // Configurar busca de produtos
    ProductManager.setupProductSearch();
});

// ===== EXPORTAR PARA ESCOPO GLOBAL =====
window.ProductManager = ProductManager;
window.CategoryManager = CategoryManager;
