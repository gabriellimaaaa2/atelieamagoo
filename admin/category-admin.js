// ===== ADMINISTRAÇÃO DE CATEGORIAS =====

const CategoryAdmin = {
    // Renderizar categorias
    renderCategories() {
        const grid = document.getElementById('categoriesGrid');
        if (!grid) return;

        if (CategoryManager.categories.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-tags"></i>
                    <h3>Nenhuma categoria encontrada</h3>
                    <p>Crie sua primeira categoria para organizar os produtos</p>
                    <button class="btn btn-primary" onclick="CategoryAdmin.showAddCategoryModal()">
                        <i class="fas fa-plus"></i> Criar Categoria
                    </button>
                </div>
            `;
            return;
        }

        grid.innerHTML = CategoryManager.categories.map(category => this.createCategoryCard(category)).join('');
    },

    // Criar card de categoria
    createCategoryCard(category) {
        const productCount = ProductManager.products.filter(p => p.category === category.id).length;
        
        return `
            <div class="category-admin-card" data-category-id="${category.id}">
                <div class="card-header">
                    <h3>${Utils.sanitizeHTML(category.name)}</h3>
                    <p>${Utils.sanitizeHTML(category.description)}</p>
                </div>
                <div class="card-body">
                    <div class="category-stats">
                        <div class="stat">
                            <span class="stat-number">${productCount}</span>
                            <span class="stat-label">Produtos</span>
                        </div>
                        <div class="stat">
                            <span class="stat-number">${category.active ? 'Ativa' : 'Inativa'}</span>
                            <span class="stat-label">Status</span>
                        </div>
                    </div>
                </div>
                <div class="card-footer">
                    <div class="card-actions">
                        <button class="btn btn-sm btn-outline" onclick="CategoryAdmin.editCategory('${category.id}')">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn btn-sm btn-outline text-error" onclick="CategoryAdmin.deleteCategory('${category.id}')">
                            <i class="fas fa-trash"></i> Excluir
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    // Mostrar modal de adicionar categoria
    showAddCategoryModal() {
        this.showCategoryModal();
    },

    // Mostrar modal de categoria
    showCategoryModal(categoryId = null) {
        const isEdit = !!categoryId;
        const category = isEdit ? CategoryManager.getCategoryById(categoryId) : null;

        const modal = Utils.createElement('div', {
            className: 'admin-modal active',
            innerHTML: `
                <div class="admin-modal-content">
                    <div class="admin-modal-header">
                        <h3>${isEdit ? 'Editar Categoria' : 'Nova Categoria'}</h3>
                        <button class="admin-modal-close" onclick="this.closest('.admin-modal').remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="admin-modal-body">
                        <form id="categoryForm">
                            <div class="form-group">
                                <label for="categoryName">Nome da Categoria *</label>
                                <input type="text" id="categoryName" name="name" required 
                                       value="${category ? Utils.sanitizeHTML(category.name) : ''}"
                                       placeholder="Ex: Bolsas, Acessórios, Decoração">
                            </div>
                            
                            <div class="form-group">
                                <label for="categoryDescription">Descrição</label>
                                <textarea id="categoryDescription" name="description" rows="3"
                                          placeholder="Descrição da categoria">${category ? Utils.sanitizeHTML(category.description) : ''}</textarea>
                            </div>
                            
                            <div class="form-group">
                                <label class="checkbox-label">
                                    <input type="checkbox" name="active" ${!category || category.active ? 'checked' : ''}>
                                    <span>Categoria ativa</span>
                                </label>
                                <small class="form-help">Categorias inativas não aparecem na loja</small>
                            </div>
                        </form>
                    </div>
                    <div class="admin-modal-footer">
                        <button class="btn btn-outline" onclick="this.closest('.admin-modal').remove()">
                            Cancelar
                        </button>
                        <button class="btn btn-primary" onclick="CategoryAdmin.saveCategory('${categoryId || ''}')">
                            ${isEdit ? 'Atualizar' : 'Criar'} Categoria
                        </button>
                    </div>
                </div>
            `
        });

        document.body.appendChild(modal);
    },

    // Salvar categoria
    saveCategory(categoryId = '') {
        const form = document.getElementById('categoryForm');
        if (!form) return;

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Validações
        if (!data.name) {
            Utils.showNotification('Nome da categoria é obrigatório', 'error');
            return;
        }

        // Verificar se já existe categoria com o mesmo nome
        const existingCategory = CategoryManager.categories.find(cat => 
            cat.name.toLowerCase() === data.name.toLowerCase() && cat.id !== categoryId
        );

        if (existingCategory) {
            Utils.showNotification('Já existe uma categoria com este nome', 'error');
            return;
        }

        // Preparar dados da categoria
        const categoryData = {
            name: data.name.trim(),
            description: data.description?.trim() || '',
            active: form.querySelector('[name="active"]').checked,
            updatedAt: new Date().toISOString()
        };

        if (categoryId) {
            // Editar categoria existente
            const categoryIndex = CategoryManager.categories.findIndex(c => c.id === categoryId);
            if (categoryIndex !== -1) {
                CategoryManager.categories[categoryIndex] = {
                    ...CategoryManager.categories[categoryIndex],
                    ...categoryData
                };
                Utils.showNotification('Categoria atualizada com sucesso!', 'success');
            }
        } else {
            // Adicionar nova categoria
            const newCategory = {
                id: Utils.generateId(),
                ...categoryData,
                createdAt: new Date().toISOString()
            };

            CategoryManager.categories.push(newCategory);
            Utils.showNotification('Categoria criada com sucesso!', 'success');
        }

        // Salvar no localStorage
        DataManager.save('categories', CategoryManager.categories);

        // Fechar modal e atualizar lista
        document.querySelector('.admin-modal').remove();
        this.renderCategories();

        // Atualizar dashboard se estiver ativo
        if (AdminManager.currentSection === 'dashboard') {
            AdminManager.renderDashboard();
        }
    },

    // Editar categoria
    editCategory(categoryId) {
        this.showCategoryModal(categoryId);
    },

    // Excluir categoria
    deleteCategory(categoryId) {
        const category = CategoryManager.getCategoryById(categoryId);
        if (!category) return;

        // Verificar se há produtos nesta categoria
        const productsInCategory = ProductManager.products.filter(p => p.category === categoryId);
        
        if (productsInCategory.length > 0) {
            Utils.showNotification(`Não é possível excluir a categoria "${category.name}" pois ela possui ${productsInCategory.length} produto(s)`, 'error');
            return;
        }

        if (confirm(`Tem certeza que deseja excluir a categoria "${category.name}"?`)) {
            const categoryIndex = CategoryManager.categories.findIndex(c => c.id === categoryId);
            if (categoryIndex !== -1) {
                CategoryManager.categories.splice(categoryIndex, 1);
                DataManager.save('categories', CategoryManager.categories);
                
                Utils.showNotification('Categoria excluída com sucesso!', 'success');
                this.renderCategories();
                
                // Atualizar dashboard se estiver ativo
                if (AdminManager.currentSection === 'dashboard') {
                    AdminManager.renderDashboard();
                }
            }
        }
    }
};

// ===== ADMINISTRAÇÃO DE PEDIDOS =====

const OrderAdmin = {
    currentFilter: '',

    // Renderizar pedidos
    renderOrders() {
        const tableBody = document.getElementById('ordersTableBody');
        if (!tableBody) return;

        const orders = this.getFilteredOrders();
        
        if (orders.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center">
                        <div class="empty-state">
                            <i class="fas fa-shopping-cart"></i>
                            <p>Nenhum pedido encontrado</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = orders.map(order => this.createOrderRow(order)).join('');
        this.setupOrderFilters();
    },

    // Obter pedidos filtrados
    getFilteredOrders() {
        let orders = AdminManager.getOrders();

        if (this.currentFilter) {
            orders = orders.filter(order => order.status === this.currentFilter);
        }

        return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    // Criar linha da tabela de pedido
    createOrderRow(order) {
        const statusClass = this.getStatusClass(order.status);
        const customerName = order.customer ? `${order.customer.firstName} ${order.customer.lastName}` : 'Cliente';

        return `
            <tr data-order-id="${order.id}">
                <td>
                    <div class="order-info">
                        <strong>#${order.id}</strong>
                        <small>${Utils.formatDate(order.createdAt)}</small>
                    </div>
                </td>
                <td>
                    <div class="customer-info">
                        <strong>${Utils.sanitizeHTML(customerName)}</strong>
                        <small>${order.customer?.email || 'N/A'}</small>
                    </div>
                </td>
                <td>${Utils.formatDate(order.createdAt)}</td>
                <td><strong>${Utils.formatPrice(order.summary?.total || 0)}</strong></td>
                <td>
                    <span class="status-badge ${statusClass}">${this.getStatusText(order.status)}</span>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="table-btn table-btn-view" onclick="OrderAdmin.viewOrder('${order.id}')" title="Visualizar">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="table-btn table-btn-edit" onclick="OrderAdmin.updateOrderStatus('${order.id}')" title="Atualizar Status">
                            <i class="fas fa-edit"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    },

    // Obter classe do status
    getStatusClass(status) {
        const statusClasses = {
            pending: 'pending',
            paid: 'active',
            shipped: 'active',
            delivered: 'active',
            cancelled: 'inactive'
        };
        return statusClasses[status] || 'pending';
    },

    // Obter texto do status
    getStatusText(status) {
        const statusTexts = {
            pending: 'Pendente',
            paid: 'Pago',
            shipped: 'Enviado',
            delivered: 'Entregue',
            cancelled: 'Cancelado'
        };
        return statusTexts[status] || status;
    },

    // Configurar filtros de pedidos
    setupOrderFilters() {
        const statusFilter = document.getElementById('orderStatusFilter');
        if (statusFilter) {
            statusFilter.value = this.currentFilter;
            statusFilter.addEventListener('change', (e) => {
                this.currentFilter = e.target.value;
                this.renderOrders();
            });
        }
    },

    // Visualizar pedido
    viewOrder(orderId) {
        const order = AdminManager.getOrders().find(o => o.id === orderId);
        if (!order) return;

        const modal = Utils.createElement('div', {
            className: 'admin-modal active',
            innerHTML: `
                <div class="admin-modal-content">
                    <div class="admin-modal-header">
                        <h3>Pedido #${order.id}</h3>
                        <button class="admin-modal-close" onclick="this.closest('.admin-modal').remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="admin-modal-body">
                        <div class="order-details">
                            <div class="order-header">
                                <div class="order-status">
                                    <span class="status-badge ${this.getStatusClass(order.status)}">${this.getStatusText(order.status)}</span>
                                    <small>Pedido realizado em ${Utils.formatDate(order.createdAt)}</small>
                                </div>
                            </div>
                            
                            <div class="order-customer">
                                <h4>Dados do Cliente</h4>
                                <p><strong>Nome:</strong> ${order.customer?.firstName} ${order.customer?.lastName}</p>
                                <p><strong>E-mail:</strong> ${order.customer?.email}</p>
                                <p><strong>Telefone:</strong> ${order.customer?.phone}</p>
                                <p><strong>CPF:</strong> ${order.customer?.cpf}</p>
                            </div>
                            
                            <div class="order-address">
                                <h4>Endereço de Entrega</h4>
                                <p>${order.address?.street}, ${order.address?.number}</p>
                                ${order.address?.complement ? `<p>${order.address.complement}</p>` : ''}
                                <p>${order.address?.neighborhood} - ${order.address?.city}/${order.address?.state}</p>
                                <p>CEP: ${order.address?.zipCode}</p>
                            </div>
                            
                            <div class="order-items">
                                <h4>Itens do Pedido</h4>
                                <div class="order-items-list">
                                    ${order.items?.map(item => `
                                        <div class="order-item">
                                            <div class="item-info">
                                                <strong>${item.name}</strong>
                                                <p>Quantidade: ${item.quantity}</p>
                                            </div>
                                            <div class="item-price">
                                                ${Utils.formatPrice(item.price * item.quantity)}
                                            </div>
                                        </div>
                                    `).join('') || '<p>Nenhum item encontrado</p>'}
                                </div>
                            </div>
                            
                            <div class="order-summary">
                                <h4>Resumo do Pedido</h4>
                                <div class="summary-line">
                                    <span>Subtotal:</span>
                                    <span>${Utils.formatPrice(order.summary?.subtotal || 0)}</span>
                                </div>
                                <div class="summary-line">
                                    <span>Frete:</span>
                                    <span>${Utils.formatPrice(order.summary?.shipping || 0)}</span>
                                </div>
                                ${order.summary?.discount ? `
                                    <div class="summary-line">
                                        <span>Desconto:</span>
                                        <span>-${Utils.formatPrice(order.summary.discount)}</span>
                                    </div>
                                ` : ''}
                                <div class="summary-line total">
                                    <span><strong>Total:</strong></span>
                                    <span><strong>${Utils.formatPrice(order.summary?.total || 0)}</strong></span>
                                </div>
                            </div>
                            
                            <div class="order-payment">
                                <h4>Forma de Pagamento</h4>
                                <p>${this.getPaymentMethodText(order.payment?.method)}</p>
                                ${order.payment?.installments > 1 ? `<p>${order.payment.installments}x de ${Utils.formatPrice((order.summary?.total || 0) / order.payment.installments)}</p>` : ''}
                            </div>
                        </div>
                    </div>
                    <div class="admin-modal-footer">
                        <button class="btn btn-outline" onclick="this.closest('.admin-modal').remove()">
                            Fechar
                        </button>
                        <button class="btn btn-primary" onclick="OrderAdmin.updateOrderStatus('${order.id}'); this.closest('.admin-modal').remove();">
                            Atualizar Status
                        </button>
                    </div>
                </div>
            `
        });

        document.body.appendChild(modal);
    },

    // Obter texto do método de pagamento
    getPaymentMethodText(method) {
        const methods = {
            credit: 'Cartão de Crédito',
            debit: 'Cartão de Débito',
            pix: 'PIX',
            boleto: 'Boleto Bancário'
        };
        return methods[method] || method;
    },

    // Atualizar status do pedido
    updateOrderStatus(orderId) {
        const order = AdminManager.getOrders().find(o => o.id === orderId);
        if (!order) return;

        const modal = Utils.createElement('div', {
            className: 'admin-modal active',
            innerHTML: `
                <div class="admin-modal-content">
                    <div class="admin-modal-header">
                        <h3>Atualizar Status - Pedido #${order.id}</h3>
                        <button class="admin-modal-close" onclick="this.closest('.admin-modal').remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="admin-modal-body">
                        <form id="statusForm">
                            <div class="form-group">
                                <label for="orderStatus">Novo Status</label>
                                <select id="orderStatus" name="status" required>
                                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pendente</option>
                                    <option value="paid" ${order.status === 'paid' ? 'selected' : ''}>Pago</option>
                                    <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Enviado</option>
                                    <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Entregue</option>
                                    <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelado</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label for="statusNote">Observações (opcional)</label>
                                <textarea id="statusNote" name="note" rows="3" placeholder="Adicione uma observação sobre a mudança de status"></textarea>
                            </div>
                        </form>
                    </div>
                    <div class="admin-modal-footer">
                        <button class="btn btn-outline" onclick="this.closest('.admin-modal').remove()">
                            Cancelar
                        </button>
                        <button class="btn btn-primary" onclick="OrderAdmin.saveOrderStatus('${orderId}')">
                            Atualizar Status
                        </button>
                    </div>
                </div>
            `
        });

        document.body.appendChild(modal);
    },

    // Salvar status do pedido
    saveOrderStatus(orderId) {
        const form = document.getElementById('statusForm');
        if (!form) return;

        const formData = new FormData(form);
        const newStatus = formData.get('status');
        const note = formData.get('note');

        const orders = AdminManager.getOrders();
        const orderIndex = orders.findIndex(o => o.id === orderId);
        
        if (orderIndex !== -1) {
            orders[orderIndex].status = newStatus;
            orders[orderIndex].updatedAt = new Date().toISOString();
            
            if (note) {
                if (!orders[orderIndex].notes) {
                    orders[orderIndex].notes = [];
                }
                orders[orderIndex].notes.push({
                    text: note,
                    timestamp: new Date().toISOString()
                });
            }

            // Salvar no localStorage
            DataManager.save('orders', orders);
            AdminManager.orders = orders;

            Utils.showNotification('Status do pedido atualizado com sucesso!', 'success');
            
            // Fechar modal e atualizar lista
            document.querySelector('.admin-modal').remove();
            this.renderOrders();
        }
    },

    // Exportar pedidos
    exportOrders() {
        const orders = AdminManager.getOrders();
        
        const data = {
            orders: orders,
            exportDate: new Date().toISOString(),
            totalOrders: orders.length,
            totalRevenue: orders.reduce((sum, order) => sum + (order.summary?.total || 0), 0)
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: 'application/json'
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pedidos-atelie-amago-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        Utils.showNotification('Pedidos exportados com sucesso!', 'success');
    }
};

// ===== EXPORTAR PARA ESCOPO GLOBAL =====
window.CategoryAdmin = CategoryAdmin;
window.OrderAdmin = OrderAdmin;
