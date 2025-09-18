// ===== GERENCIAMENTO DO PAINEL ADMINISTRATIVO =====

const AdminManager = {
    currentSection: 'dashboard',
    isLoading: false,
    charts: {},
    notifications: [],

    // Inicializar painel administrativo
    async init() {
        try {
            this.showLoading();
            
            // Configurar navegação
            this.setupNavigation();
            
            // Configurar eventos
            this.setupEventListeners();
            
            // Carregar dados iniciais
            await this.loadInitialData();
            
            // Renderizar dashboard
            this.renderDashboard();
            
            // Configurar notificações
            this.setupNotifications();
            
            // Verificar estoque baixo
            this.checkLowStock();
            
            this.hideLoading();
            
            console.log('✅ Painel administrativo carregado com sucesso!');
        } catch (error) {
            console.error('❌ Erro ao inicializar painel administrativo:', error);
            Utils.showNotification('Erro ao carregar painel administrativo', 'error');
        }
    },

    // Mostrar loading
    showLoading() {
        const loading = document.getElementById('adminLoading');
        if (loading) {
            loading.style.display = 'flex';
        }
    },

    // Esconder loading
    hideLoading() {
        const loading = document.getElementById('adminLoading');
        const container = document.getElementById('adminContainer');
        
        if (loading && container) {
            setTimeout(() => {
                loading.classList.add('fade-out');
                container.style.display = 'flex';
                
                setTimeout(() => {
                    loading.style.display = 'none';
                }, 500);
            }, 1000);
        }
    },

    // Configurar navegação
    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                if (section) {
                    this.navigateToSection(section);
                }
            });
        });
    },

    // Navegar para seção
    navigateToSection(section) {
        // Atualizar navegação ativa
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        document.querySelector(`[data-section="${section}"]`)?.classList.add('active');
        
        // Mostrar seção correspondente
        document.querySelectorAll('.content-section').forEach(sec => {
            sec.classList.remove('active');
        });
        
        const targetSection = document.getElementById(`${section}-section`);
        if (targetSection) {
            targetSection.classList.add('active');
        }
        
        // Atualizar título da página
        this.updatePageTitle(section);
        
        // Carregar dados da seção se necessário
        this.loadSectionData(section);
        
        this.currentSection = section;
    },

    // Atualizar título da página
    updatePageTitle(section) {
        const titles = {
            dashboard: 'Dashboard',
            produtos: 'Produtos',
            categorias: 'Categorias',
            pedidos: 'Pedidos',
            promocoes: 'Promoções',
            design: 'Cores e Design',
            textos: 'Textos do Site',
            configuracoes: 'Configurações'
        };
        
        const pageTitle = document.getElementById('pageTitle');
        if (pageTitle) {
            pageTitle.textContent = titles[section] || 'Painel Administrativo';
        }
    },

    // Configurar event listeners
    setupEventListeners() {
        // Toggle sidebar mobile
        const mobileMenuToggle = document.getElementById('mobileMenuToggle');
        const sidebar = document.getElementById('adminSidebar');
        
        if (mobileMenuToggle && sidebar) {
            mobileMenuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('open');
            });
        }
        
        // Fechar sidebar ao clicar fora (mobile)
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 1024) {
                if (!sidebar.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
                    sidebar.classList.remove('open');
                }
            }
        });
        
        // Notificações
        const notificationBtn = document.getElementById('notificationBtn');
        if (notificationBtn) {
            notificationBtn.addEventListener('click', () => {
                this.showNotificationsModal();
            });
        }
        
        // Resize handler
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    },

    // Carregar dados iniciais
    async loadInitialData() {
        // Carregar produtos se não estiverem carregados
        if (ProductManager.products.length === 0) {
            await ProductManager.loadProducts();
        }
        
        // Carregar categorias se não estiverem carregadas
        if (CategoryManager.categories.length === 0) {
            await CategoryManager.loadCategories();
        }
        
        // Carregar pedidos
        this.loadOrders();
        
        // Carregar promoções
        this.loadPromotions();
    },

    // Carregar dados da seção
    loadSectionData(section) {
        switch (section) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'produtos':
                if (window.ProductAdmin) {
                    ProductAdmin.renderProducts();
                }
                break;
            case 'categorias':
                if (window.CategoryAdmin) {
                    CategoryAdmin.renderCategories();
                }
                break;
            case 'pedidos':
                if (window.OrderAdmin) {
                    OrderAdmin.renderOrders();
                }
                break;
            case 'promocoes':
                if (window.PromotionAdmin) {
                    PromotionAdmin.renderPromotions();
                }
                break;
        }
    },

    // Renderizar dashboard
    renderDashboard() {
        this.updateDashboardStats();
        this.renderCharts();
        this.renderRecentActivity();
    },

    // Atualizar estatísticas do dashboard
    updateDashboardStats() {
        const products = ProductManager.products;
        const orders = this.getOrders();
        const lowStockProducts = products.filter(p => p.stock <= 4);
        
        // Total de produtos
        const totalProductsEl = document.getElementById('totalProducts');
        if (totalProductsEl) {
            totalProductsEl.textContent = products.length;
        }
        
        // Total de pedidos
        const totalOrdersEl = document.getElementById('totalOrders');
        if (totalOrdersEl) {
            totalOrdersEl.textContent = orders.length;
        }
        
        // Receita total
        const totalRevenue = orders.reduce((sum, order) => {
            return sum + (order.summary?.total || 0);
        }, 0);
        
        const totalRevenueEl = document.getElementById('totalRevenue');
        if (totalRevenueEl) {
            totalRevenueEl.textContent = Utils.formatPrice(totalRevenue);
        }
        
        // Produtos com estoque baixo
        const lowStockEl = document.getElementById('lowStockProducts');
        if (lowStockEl) {
            lowStockEl.textContent = lowStockProducts.length;
        }
        
        // Atualizar badges na navegação
        const lowStockBadge = document.getElementById('lowStockBadge');
        if (lowStockBadge) {
            lowStockBadge.textContent = lowStockProducts.length;
            lowStockBadge.style.display = lowStockProducts.length > 0 ? 'flex' : 'none';
        }
        
        // Pedidos novos (últimas 24h)
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        const newOrders = orders.filter(order => 
            new Date(order.createdAt) > yesterday
        );
        
        const newOrdersBadge = document.getElementById('newOrdersBadge');
        if (newOrdersBadge) {
            newOrdersBadge.textContent = newOrders.length;
            newOrdersBadge.style.display = newOrders.length > 0 ? 'flex' : 'none';
        }
        
        // Stats do header
        const visitorsToday = document.getElementById('visitorsToday');
        const salesToday = document.getElementById('salesToday');
        
        if (visitorsToday) {
            visitorsToday.textContent = Math.floor(Math.random() * 100) + 50; // Simulado
        }
        
        if (salesToday) {
            const todayOrders = orders.filter(order => {
                const orderDate = new Date(order.createdAt);
                const today = new Date();
                return orderDate.toDateString() === today.toDateString();
            });
            salesToday.textContent = todayOrders.length;
        }
    },

    // Renderizar gráficos
    renderCharts() {
        this.renderSalesChart();
        this.renderCategoryChart();
    },

    // Gráfico de vendas
    renderSalesChart() {
        const canvas = document.getElementById('salesChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // Destruir gráfico anterior se existir
        if (this.charts.sales) {
            this.charts.sales.destroy();
        }
        
        // Dados dos últimos 7 dias
        const last7Days = [];
        const salesData = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            last7Days.push(date.toLocaleDateString('pt-BR', { 
                day: '2-digit', 
                month: '2-digit' 
            }));
            
            // Simular dados de vendas
            salesData.push(Math.floor(Math.random() * 10) + 1);
        }
        
        this.charts.sales = new Chart(ctx, {
            type: 'line',
            data: {
                labels: last7Days,
                datasets: [{
                    label: 'Vendas',
                    data: salesData,
                    borderColor: getComputedStyle(document.documentElement)
                        .getPropertyValue('--primary-color'),
                    backgroundColor: getComputedStyle(document.documentElement)
                        .getPropertyValue('--primary-color') + '20',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    },

    // Gráfico de categorias
    renderCategoryChart() {
        const canvas = document.getElementById('categoryChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // Destruir gráfico anterior se existir
        if (this.charts.category) {
            this.charts.category.destroy();
        }
        
        // Contar produtos por categoria
        const categoryCount = {};
        ProductManager.products.forEach(product => {
            categoryCount[product.category] = (categoryCount[product.category] || 0) + 1;
        });
        
        const labels = Object.keys(categoryCount);
        const data = Object.values(categoryCount);
        
        // Cores para o gráfico
        const colors = [
            '#8B4513', '#D2691E', '#F4A460', '#DEB887', '#CD853F'
        ];
        
        this.charts.category = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels.map(label => {
                    const category = CategoryManager.getCategoryById(label);
                    return category ? category.name : label;
                }),
                datasets: [{
                    data: data,
                    backgroundColor: colors.slice(0, labels.length),
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    },

    // Renderizar atividade recente
    renderRecentActivity() {
        const activityList = document.getElementById('recentActivity');
        if (!activityList) return;
        
        const activities = this.generateRecentActivities();
        
        activityList.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">
                    <i class="${activity.icon}"></i>
                </div>
                <div class="activity-info">
                    <h4>${activity.title}</h4>
                    <p>${activity.description}</p>
                </div>
                <div class="activity-time">
                    ${activity.time}
                </div>
            </div>
        `).join('');
    },

    // Gerar atividades recentes
    generateRecentActivities() {
        const activities = [];
        const orders = this.getOrders().slice(0, 5);
        const products = ProductManager.products.slice(0, 3);
        
        // Adicionar pedidos recentes
        orders.forEach(order => {
            activities.push({
                icon: 'fas fa-shopping-cart',
                title: `Novo pedido #${order.id}`,
                description: `Pedido de ${order.customer?.firstName || 'Cliente'} - ${Utils.formatPrice(order.summary?.total || 0)}`,
                time: this.getRelativeTime(order.createdAt)
            });
        });
        
        // Adicionar produtos com estoque baixo
        const lowStockProducts = products.filter(p => p.stock <= 4);
        lowStockProducts.forEach(product => {
            activities.push({
                icon: 'fas fa-exclamation-triangle',
                title: 'Estoque baixo',
                description: `${product.name} - ${product.stock} unidades restantes`,
                time: 'Agora'
            });
        });
        
        // Ordenar por data
        return activities.sort((a, b) => {
            if (a.time === 'Agora') return -1;
            if (b.time === 'Agora') return 1;
            return 0;
        }).slice(0, 10);
    },

    // Obter tempo relativo
    getRelativeTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffInMinutes = Math.floor((now - date) / (1000 * 60));
        
        if (diffInMinutes < 1) return 'Agora';
        if (diffInMinutes < 60) return `${diffInMinutes}min atrás`;
        
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours}h atrás`;
        
        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays < 7) return `${diffInDays}d atrás`;
        
        return date.toLocaleDateString('pt-BR');
    },

    // Carregar pedidos
    loadOrders() {
        const orders = DataManager.load('orders') || [];
        this.orders = orders;
        return orders;
    },

    // Obter pedidos
    getOrders() {
        return this.orders || [];
    },

    // Carregar promoções
    loadPromotions() {
        const promotions = DataManager.load('promotions') || [];
        this.promotions = promotions;
        return promotions;
    },

    // Verificar estoque baixo
    checkLowStock() {
        const lowStockProducts = ProductManager.products.filter(p => p.stock <= 4);
        
        if (lowStockProducts.length > 0) {
            this.addNotification({
                type: 'warning',
                title: 'Estoque Baixo',
                message: `${lowStockProducts.length} produto(s) com estoque baixo`,
                action: () => this.navigateToSection('produtos')
            });
        }
    },

    // Configurar notificações
    setupNotifications() {
        this.notifications = [];
        this.updateNotificationCount();
    },

    // Adicionar notificação
    addNotification(notification) {
        notification.id = Utils.generateId();
        notification.timestamp = new Date().toISOString();
        this.notifications.unshift(notification);
        this.updateNotificationCount();
    },

    // Atualizar contador de notificações
    updateNotificationCount() {
        const notificationCount = document.querySelector('.notification-count');
        if (notificationCount) {
            notificationCount.textContent = this.notifications.length;
            notificationCount.style.display = this.notifications.length > 0 ? 'flex' : 'none';
        }
    },

    // Mostrar modal de notificações
    showNotificationsModal() {
        const modal = document.createElement('div');
        modal.className = 'admin-modal active';
        modal.innerHTML = `
            <div class="admin-modal-content">
                <div class="admin-modal-header">
                    <h3>Notificações</h3>
                    <button class="admin-modal-close" onclick="this.closest('.admin-modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="admin-modal-body">
                    ${this.notifications.length === 0 ? 
                        '<p class="text-center">Nenhuma notificação</p>' :
                        this.notifications.map(notification => `
                            <div class="notification-item">
                                <div class="notification-icon ${notification.type}">
                                    <i class="fas fa-${notification.type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
                                </div>
                                <div class="notification-content">
                                    <h4>${notification.title}</h4>
                                    <p>${notification.message}</p>
                                    <small>${this.getRelativeTime(notification.timestamp)}</small>
                                </div>
                                ${notification.action ? 
                                    '<button class="btn btn-sm btn-primary" onclick="' + notification.action + '">Ver</button>' : 
                                    ''
                                }
                            </div>
                        `).join('')
                    }
                </div>
                <div class="admin-modal-footer">
                    <button class="btn btn-outline" onclick="AdminManager.clearNotifications(); this.closest('.admin-modal').remove();">
                        Limpar Todas
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    },

    // Limpar notificações
    clearNotifications() {
        this.notifications = [];
        this.updateNotificationCount();
    },

    // Handle resize
    handleResize() {
        // Reajustar gráficos
        Object.values(this.charts).forEach(chart => {
            if (chart && chart.resize) {
                chart.resize();
            }
        });
        
        // Fechar sidebar em mobile se necessário
        if (window.innerWidth > 1024) {
            const sidebar = document.getElementById('adminSidebar');
            if (sidebar) {
                sidebar.classList.remove('open');
            }
        }
    },

    // Ações rápidas
    quickAddProduct() {
        this.navigateToSection('produtos');
        setTimeout(() => {
            if (window.ProductAdmin) {
                ProductAdmin.showAddProductModal();
            }
        }, 100);
    },

    quickAddCategory() {
        this.navigateToSection('categorias');
        setTimeout(() => {
            if (window.CategoryAdmin) {
                CategoryAdmin.showAddCategoryModal();
            }
        }, 100);
    },

    quickPromotion() {
        this.navigateToSection('promocoes');
        setTimeout(() => {
            if (window.PromotionAdmin) {
                PromotionAdmin.showAddPromotionModal();
            }
        }, 100);
    },

    // Exportar dados
    exportData() {
        const data = {
            products: ProductManager.products,
            categories: CategoryManager.categories,
            orders: this.getOrders(),
            promotions: this.promotions || [],
            settings: AppState.settings,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: 'application/json'
        });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `atelie-amago-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        Utils.showNotification('Dados exportados com sucesso!', 'success');
    }
};

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    // Aguardar carregamento dos scripts principais
    setTimeout(() => {
        AdminManager.init();
    }, 500);
});

// ===== EXPORTAR PARA ESCOPO GLOBAL =====
window.AdminManager = AdminManager;
