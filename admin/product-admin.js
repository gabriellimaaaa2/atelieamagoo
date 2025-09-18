// ===== ADMINISTRAÇÃO DE PRODUTOS =====

const ProductAdmin = {
    currentPage: 1,
    itemsPerPage: 10,
    currentFilter: '',
    currentCategory: '',
    currentStock: '',

    // Renderizar produtos na tabela
    renderProducts() {
        const tableBody = document.getElementById('productsTableBody');
        if (!tableBody) return;

        // Aplicar filtros
        let filteredProducts = this.applyFilters();
        
        // Paginação
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const productsToShow = filteredProducts.slice(startIndex, endIndex);

        // Renderizar linhas da tabela
        tableBody.innerHTML = productsToShow.map(product => this.createProductRow(product)).join('');

        // Atualizar paginação
        this.updatePagination(filteredProducts.length);

        // Configurar filtros
        this.setupFilters();
    },

    // Aplicar filtros
    applyFilters() {
        let products = [...ProductManager.products];

        // Filtro de busca
        if (this.currentFilter) {
            const searchTerm = this.currentFilter.toLowerCase();
            products = products.filter(product => 
                product.name.toLowerCase().includes(searchTerm) ||
                product.description.toLowerCase().includes(searchTerm) ||
                product.tags.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        }

        // Filtro de categoria
        if (this.currentCategory) {
            products = products.filter(product => product.category === this.currentCategory);
        }

        // Filtro de estoque
        if (this.currentStock) {
            switch (this.currentStock) {
                case 'low':
                    products = products.filter(product => product.stock <= 4);
                    break;
                case 'out':
                    products = products.filter(product => product.stock === 0);
                    break;
                case 'normal':
                    products = products.filter(product => product.stock > 4);
                    break;
            }
        }

        return products;
    },

    // Criar linha da tabela de produto
    createProductRow(product) {
        const stockStatus = this.getStockStatus(product.stock);
        const status = product.stock > 0 ? 'active' : 'inactive';

        return `
            <tr data-product-id="${product.id}">
                <td>
                    <div class="product-info">
                        <div class="product-image-thumb">
                            <i class="fas fa-gem"></i>
                        </div>
                        <div class="product-details">
                            <h4>${Utils.sanitizeHTML(product.name)}</h4>
                            <p>${Utils.truncate(product.description, 50)}</p>
                            <small>ID: ${product.id}</small>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="category-badge">${this.getCategoryName(product.category)}</span>
                </td>
                <td>
                    <div class="price-info">
                        <span class="current-price">${Utils.formatPrice(product.price)}</span>
                        ${product.originalPrice ? `<span class="original-price">${Utils.formatPrice(product.originalPrice)}</span>` : ''}
                        ${product.discount > 0 ? `<span class="discount-badge">-${product.discount}%</span>` : ''}
                    </div>
                </td>
                <td>
                    <div class="stock-info">
                        <span class="stock-quantity ${stockStatus.class}">${product.stock}</span>
                        <small>${stockStatus.text}</small>
                    </div>
                </td>
                <td>
                    <span class="status-badge ${status}">${status === 'active' ? 'Ativo' : 'Inativo'}</span>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="table-btn table-btn-view" onclick="ProductAdmin.viewProduct('${product.id}')" title="Visualizar">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="table-btn table-btn-edit" onclick="ProductAdmin.editProduct('${product.id}')" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="table-btn table-btn-delete" onclick="ProductAdmin.deleteProduct('${product.id}')" title="Excluir">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    },

    // Obter status do estoque
    getStockStatus(stock) {
        if (stock === 0) {
            return { class: 'out-of-stock', text: 'Sem estoque' };
        } else if (stock <= 4) {
            return { class: 'low-stock', text: 'Estoque baixo' };
        } else {
            return { class: 'in-stock', text: 'Em estoque' };
        }
    },

    // Obter nome da categoria
    getCategoryName(categoryId) {
        const category = CategoryManager.getCategoryById(categoryId);
        return category ? category.name : categoryId;
    },

    // Configurar filtros
    setupFilters() {
        // Busca
        const searchInput = document.getElementById('productSearch');
        if (searchInput) {
            searchInput.value = this.currentFilter;
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.currentFilter = e.target.value;
                this.currentPage = 1;
                this.renderProducts();
            }, 300));
        }

        // Filtro de categoria
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            // Preencher opções de categoria
            categoryFilter.innerHTML = '<option value="">Todas as categorias</option>' +
                CategoryManager.categories.map(cat => 
                    `<option value="${cat.id}" ${cat.id === this.currentCategory ? 'selected' : ''}>${cat.name}</option>`
                ).join('');

            categoryFilter.addEventListener('change', (e) => {
                this.currentCategory = e.target.value;
                this.currentPage = 1;
                this.renderProducts();
            });
        }

        // Filtro de estoque
        const stockFilter = document.getElementById('stockFilter');
        if (stockFilter) {
            stockFilter.value = this.currentStock;
            stockFilter.addEventListener('change', (e) => {
                this.currentStock = e.target.value;
                this.currentPage = 1;
                this.renderProducts();
            });
        }
    },

    // Atualizar paginação
    updatePagination(totalItems) {
        const pagination = document.getElementById('productsPagination');
        if (!pagination) return;

        const totalPages = Math.ceil(totalItems / this.itemsPerPage);
        
        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        let paginationHTML = `
            <div class="pagination-info">
                Mostrando ${(this.currentPage - 1) * this.itemsPerPage + 1} a ${Math.min(this.currentPage * this.itemsPerPage, totalItems)} de ${totalItems} produtos
            </div>
            <div class="pagination-controls">
                <button class="pagination-btn" ${this.currentPage === 1 ? 'disabled' : ''} onclick="ProductAdmin.goToPage(${this.currentPage - 1})">
                    <i class="fas fa-chevron-left"></i> Anterior
                </button>
        `;

        // Páginas
        const startPage = Math.max(1, this.currentPage - 2);
        const endPage = Math.min(totalPages, this.currentPage + 2);

        for (let i = startPage; i <= endPage; i++) {
            paginationHTML += `
                <button class="pagination-btn ${i === this.currentPage ? 'active' : ''}" onclick="ProductAdmin.goToPage(${i})">
                    ${i}
                </button>
            `;
        }

        paginationHTML += `
                <button class="pagination-btn" ${this.currentPage === totalPages ? 'disabled' : ''} onclick="ProductAdmin.goToPage(${this.currentPage + 1})">
                    Próximo <i class="fas fa-chevron-right"></i>
                </button>
            </div>
        `;

        pagination.innerHTML = paginationHTML;
    },

    // Ir para página
    goToPage(page) {
        this.currentPage = page;
        this.renderProducts();
    },

    // Mostrar modal de adicionar produto
    showAddProductModal() {
        this.showProductModal();
    },

    // Mostrar modal de produto
    showProductModal(productId = null) {
        const isEdit = !!productId;
        const product = isEdit ? ProductManager.getProductById(productId) : null;

        const modal = Utils.createElement('div', {
            className: 'admin-modal active',
            innerHTML: `
                <div class="admin-modal-content">
                    <div class="admin-modal-header">
                        <h3>${isEdit ? 'Editar Produto' : 'Adicionar Produto'}</h3>
                        <button class="admin-modal-close" onclick="this.closest('.admin-modal').remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="admin-modal-body">
                        <form id="productForm">
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="productName">Nome do Produto *</label>
                                    <input type="text" id="productName" name="name" required 
                                           value="${product ? Utils.sanitizeHTML(product.name) : ''}"
                                           placeholder="Nome do produto">
                                </div>
                                <div class="form-group">
                                    <label for="productCategory">Categoria *</label>
                                    <select id="productCategory" name="category" required>
                                        <option value="">Selecione uma categoria</option>
                                        ${CategoryManager.categories.map(cat => 
                                            `<option value="${cat.id}" ${product && product.category === cat.id ? 'selected' : ''}>${cat.name}</option>`
                                        ).join('')}
                                    </select>
                                    ${CategoryManager.categories.length === 0 ? 
                                        '<p class="form-help">Não existe categoria. <a href="#" onclick="CategoryAdmin.showAddCategoryModal()">Crie uma nova categoria</a>.</p>' : 
                                        ''
                                    }
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="productDescription">Descrição *</label>
                                <textarea id="productDescription" name="description" required rows="3"
                                          placeholder="Descrição do produto">${product ? Utils.sanitizeHTML(product.description) : ''}</textarea>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="productPrice">Preço (R$) *</label>
                                    <input type="number" id="productPrice" name="price" required step="0.01" min="0"
                                           value="${product ? product.price : ''}"
                                           placeholder="0,00">
                                </div>
                                <div class="form-group">
                                    <label for="productStock">Estoque *</label>
                                    <input type="number" id="productStock" name="stock" required min="0"
                                           value="${product ? product.stock : ''}"
                                           placeholder="Quantidade em estoque">
                                </div>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="productMaterial">Material</label>
                                    <input type="text" id="productMaterial" name="material"
                                           value="${product ? Utils.sanitizeHTML(product.material) : ''}"
                                           placeholder="Ex: Couro, Macramê, etc.">
                                </div>
                                <div class="form-group">
                                    <label for="productColor">Cor</label>
                                    <input type="text" id="productColor" name="color"
                                           value="${product ? Utils.sanitizeHTML(product.color) : ''}"
                                           placeholder="Ex: Natural, Marrom, etc.">
                                </div>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="productSize">Tamanho</label>
                                    <input type="text" id="productSize" name="size"
                                           value="${product ? Utils.sanitizeHTML(product.size) : ''}"
                                           placeholder="Ex: P, M, G, Ajustável">
                                </div>
                                <div class="form-group">
                                    <label for="productWeight">Peso (g)</label>
                                    <input type="number" id="productWeight" name="weight" min="0"
                                           value="${product ? product.weight : ''}"
                                           placeholder="Peso em gramas">
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="productTags">Tags (separadas por vírgula)</label>
                                <input type="text" id="productTags" name="tags"
                                       value="${product ? product.tags.join(', ') : ''}"
                                       placeholder="artesanal, feito à mão, único">
                            </div>
                            
                            <div class="form-group">
                                <label>Opções</label>
                                <div class="checkbox-group">
                                    <label class="checkbox-label">
                                        <input type="checkbox" name="featured" ${product && product.featured ? 'checked' : ''}>
                                        <span>Produto em destaque</span>
                                    </label>
                                    <label class="checkbox-label">
                                        <input type="checkbox" name="new" ${product && product.new ? 'checked' : ''}>
                                        <span>Produto novo</span>
                                    </label>
                                    <label class="checkbox-label">
                                        <input type="checkbox" name="bestseller" ${product && product.bestseller ? 'checked' : ''}>
                                        <span>Mais vendido</span>
                                    </label>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="admin-modal-footer">
                        <button class="btn btn-outline" onclick="this.closest('.admin-modal').remove()">
                            Cancelar
                        </button>
                        <button class="btn btn-primary" onclick="ProductAdmin.saveProduct('${productId || ''}')">
                            ${isEdit ? 'Atualizar' : 'Adicionar'} Produto
                        </button>
                    </div>
                </div>
            `
        });

        document.body.appendChild(modal);
    },

    // Salvar produto
    saveProduct(productId = '') {
        const form = document.getElementById('productForm');
        if (!form) return;

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Validações
        if (!data.name || !data.category || !data.description || !data.price || !data.stock) {
            Utils.showNotification('Preencha todos os campos obrigatórios', 'error');
            return;
        }

        if (CategoryManager.categories.length === 0) {
            Utils.showNotification('Não existe categoria. Crie uma nova categoria.', 'error');
            return;
        }

        // Preparar dados do produto
        const productData = {
            name: data.name.trim(),
            category: data.category,
            description: data.description.trim(),
            price: parseFloat(data.price),
            stock: parseInt(data.stock),
            material: data.material?.trim() || 'Artesanal',
            color: data.color?.trim() || 'Natural',
            size: data.size?.trim() || 'Único',
            weight: data.weight ? parseInt(data.weight) : 30,
            tags: data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
            featured: form.querySelector('[name="featured"]').checked,
            new: form.querySelector('[name="new"]').checked,
            bestseller: form.querySelector('[name="bestseller"]').checked,
            updatedAt: new Date().toISOString()
        };

        // Adicionar tags padrão
        if (!productData.tags.includes('artesanal')) {
            productData.tags.unshift('artesanal');
        }

        if (productId) {
            // Editar produto existente
            const productIndex = ProductManager.products.findIndex(p => p.id === productId);
            if (productIndex !== -1) {
                ProductManager.products[productIndex] = {
                    ...ProductManager.products[productIndex],
                    ...productData
                };
                Utils.showNotification('Produto atualizado com sucesso!', 'success');
            }
        } else {
            // Adicionar novo produto
            const newProduct = {
                id: Utils.generateId(),
                ...productData,
                image: `/assets/img/products/product-${ProductManager.products.length + 1}.jpg`,
                images: [
                    `/assets/img/products/product-${ProductManager.products.length + 1}.jpg`,
                    `/assets/img/products/product-${ProductManager.products.length + 1}-2.jpg`
                ],
                rating: (Math.random() * 2 + 3).toFixed(1),
                reviews: Math.floor(Math.random() * 20),
                createdAt: new Date().toISOString()
            };

            ProductManager.products.unshift(newProduct);
            Utils.showNotification('Produto adicionado com sucesso!', 'success');
        }

        // Salvar no localStorage
        DataManager.save('products', ProductManager.products);

        // Fechar modal e atualizar lista
        document.querySelector('.admin-modal').remove();
        this.renderProducts();

        // Atualizar dashboard se estiver ativo
        if (AdminManager.currentSection === 'dashboard') {
            AdminManager.renderDashboard();
        }
    },

    // Visualizar produto
    viewProduct(productId) {
        const product = ProductManager.getProductById(productId);
        if (!product) return;

        const modal = Utils.createElement('div', {
            className: 'admin-modal active',
            innerHTML: `
                <div class="admin-modal-content">
                    <div class="admin-modal-header">
                        <h3>Detalhes do Produto</h3>
                        <button class="admin-modal-close" onclick="this.closest('.admin-modal').remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="admin-modal-body">
                        <div class="product-details-view">
                            <div class="product-image-large">
                                <i class="fas fa-gem"></i>
                            </div>
                            <div class="product-info-detailed">
                                <h2>${Utils.sanitizeHTML(product.name)}</h2>
                                <p class="product-description">${Utils.sanitizeHTML(product.description)}</p>
                                
                                <div class="product-specs">
                                    <div class="spec-item">
                                        <strong>Categoria:</strong> ${this.getCategoryName(product.category)}
                                    </div>
                                    <div class="spec-item">
                                        <strong>Preço:</strong> ${Utils.formatPrice(product.price)}
                                        ${product.originalPrice ? ` <span class="original-price">(era ${Utils.formatPrice(product.originalPrice)})</span>` : ''}
                                    </div>
                                    <div class="spec-item">
                                        <strong>Estoque:</strong> ${product.stock} unidades
                                    </div>
                                    <div class="spec-item">
                                        <strong>Material:</strong> ${product.material}
                                    </div>
                                    <div class="spec-item">
                                        <strong>Cor:</strong> ${product.color}
                                    </div>
                                    <div class="spec-item">
                                        <strong>Tamanho:</strong> ${product.size}
                                    </div>
                                    <div class="spec-item">
                                        <strong>Peso:</strong> ${product.weight}g
                                    </div>
                                    <div class="spec-item">
                                        <strong>Avaliação:</strong> ${product.rating} ⭐ (${product.reviews} avaliações)
                                    </div>
                                </div>
                                
                                <div class="product-badges">
                                    ${product.featured ? '<span class="badge badge-featured">Destaque</span>' : ''}
                                    ${product.new ? '<span class="badge badge-new">Novo</span>' : ''}
                                    ${product.bestseller ? '<span class="badge badge-bestseller">Mais Vendido</span>' : ''}
                                    ${product.discount > 0 ? `<span class="badge badge-discount">-${product.discount}%</span>` : ''}
                                </div>
                                
                                <div class="product-tags">
                                    <strong>Tags:</strong>
                                    ${product.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                                </div>
                                
                                <div class="product-dates">
                                    <small>
                                        <strong>Criado em:</strong> ${Utils.formatDate(product.createdAt)}<br>
                                        <strong>Atualizado em:</strong> ${Utils.formatDate(product.updatedAt)}
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="admin-modal-footer">
                        <button class="btn btn-outline" onclick="this.closest('.admin-modal').remove()">
                            Fechar
                        </button>
                        <button class="btn btn-primary" onclick="ProductAdmin.editProduct('${product.id}'); this.closest('.admin-modal').remove();">
                            Editar Produto
                        </button>
                    </div>
                </div>
            `
        });

        document.body.appendChild(modal);
    },

    // Editar produto
    editProduct(productId) {
        this.showProductModal(productId);
    },

    // Excluir produto
    deleteProduct(productId) {
        const product = ProductManager.getProductById(productId);
        if (!product) return;

        if (confirm(`Tem certeza que deseja excluir o produto "${product.name}"?`)) {
            const productIndex = ProductManager.products.findIndex(p => p.id === productId);
            if (productIndex !== -1) {
                ProductManager.products.splice(productIndex, 1);
                DataManager.save('products', ProductManager.products);
                
                Utils.showNotification('Produto excluído com sucesso!', 'success');
                this.renderProducts();
                
                // Atualizar dashboard se estiver ativo
                if (AdminManager.currentSection === 'dashboard') {
                    AdminManager.renderDashboard();
                }
            }
        }
    },

    // Exportar produtos
    exportProducts() {
        const data = {
            products: ProductManager.products,
            exportDate: new Date().toISOString(),
            totalProducts: ProductManager.products.length
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: 'application/json'
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `produtos-atelie-amago-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        Utils.showNotification('Produtos exportados com sucesso!', 'success');
    }
};

// ===== EXPORTAR PARA ESCOPO GLOBAL =====
window.ProductAdmin = ProductAdmin;
