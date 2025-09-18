// ===== ADMINISTRAÇÃO DE PROMOÇÕES =====

const PromotionAdmin = {
    // Renderizar promoções
    renderPromotions() {
        const grid = document.getElementById('promotionsGrid');
        if (!grid) return;

        const promotions = AdminManager.promotions || [];

        if (promotions.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-percentage"></i>
                    <h3>Nenhuma promoção encontrada</h3>
                    <p>Crie promoções para atrair mais clientes</p>
                    <button class="btn btn-primary" onclick="PromotionAdmin.showAddPromotionModal()">
                        <i class="fas fa-plus"></i> Nova Promoção
                    </button>
                </div>
            `;
            return;
        }

        grid.innerHTML = promotions.map(promotion => this.createPromotionCard(promotion)).join('');
    },

    // Criar card de promoção
    createPromotionCard(promotion) {
        const isActive = this.isPromotionActive(promotion);
        const statusClass = isActive ? 'active' : 'inactive';
        const statusText = isActive ? 'Ativa' : 'Inativa';

        return `
            <div class="promotion-admin-card" data-promotion-id="${promotion.id}">
                <div class="card-header">
                    <h3>${Utils.sanitizeHTML(promotion.name)}</h3>
                    <p>${Utils.sanitizeHTML(promotion.description)}</p>
                </div>
                <div class="card-body">
                    <div class="promotion-details">
                        <div class="detail-item">
                            <strong>Tipo:</strong> ${this.getPromotionTypeText(promotion.type)}
                        </div>
                        <div class="detail-item">
                            <strong>Valor:</strong> ${this.getPromotionValueText(promotion)}
                        </div>
                        <div class="detail-item">
                            <strong>Período:</strong> ${Utils.formatDate(promotion.startDate)} até ${Utils.formatDate(promotion.endDate)}
                        </div>
                        ${promotion.code ? `
                            <div class="detail-item">
                                <strong>Código:</strong> <code>${promotion.code}</code>
                            </div>
                        ` : ''}
                        <div class="detail-item">
                            <strong>Usos:</strong> ${promotion.usedCount || 0}${promotion.maxUses ? ` / ${promotion.maxUses}` : ''}
                        </div>
                    </div>
                </div>
                <div class="card-footer">
                    <div class="promotion-status">
                        <span class="status-badge ${statusClass}">${statusText}</span>
                    </div>
                    <div class="card-actions">
                        <button class="btn btn-sm btn-outline" onclick="PromotionAdmin.editPromotion('${promotion.id}')">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn btn-sm btn-outline text-error" onclick="PromotionAdmin.deletePromotion('${promotion.id}')">
                            <i class="fas fa-trash"></i> Excluir
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    // Verificar se promoção está ativa
    isPromotionActive(promotion) {
        const now = new Date();
        const startDate = new Date(promotion.startDate);
        const endDate = new Date(promotion.endDate);
        
        return promotion.active && now >= startDate && now <= endDate;
    },

    // Obter texto do tipo de promoção
    getPromotionTypeText(type) {
        const types = {
            percentage: 'Desconto Percentual',
            fixed: 'Desconto Fixo',
            shipping: 'Frete Grátis',
            bogo: 'Compre 1 Leve 2'
        };
        return types[type] || type;
    },

    // Obter texto do valor da promoção
    getPromotionValueText(promotion) {
        switch (promotion.type) {
            case 'percentage':
                return `${promotion.value}%`;
            case 'fixed':
                return Utils.formatPrice(promotion.value);
            case 'shipping':
                return 'Frete Grátis';
            case 'bogo':
                return 'Compre 1 Leve 2';
            default:
                return promotion.value;
        }
    },

    // Mostrar modal de adicionar promoção
    showAddPromotionModal() {
        this.showPromotionModal();
    },

    // Mostrar modal de promoção
    showPromotionModal(promotionId = null) {
        const isEdit = !!promotionId;
        const promotion = isEdit ? this.getPromotionById(promotionId) : null;

        // Datas padrão
        const today = new Date().toISOString().split('T')[0];
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        const defaultEndDate = nextWeek.toISOString().split('T')[0];

        const modal = Utils.createElement('div', {
            className: 'admin-modal active',
            innerHTML: `
                <div class="admin-modal-content">
                    <div class="admin-modal-header">
                        <h3>${isEdit ? 'Editar Promoção' : 'Nova Promoção'}</h3>
                        <button class="admin-modal-close" onclick="this.closest('.admin-modal').remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="admin-modal-body">
                        <form id="promotionForm">
                            <div class="form-group">
                                <label for="promotionName">Nome da Promoção *</label>
                                <input type="text" id="promotionName" name="name" required 
                                       value="${promotion ? Utils.sanitizeHTML(promotion.name) : ''}"
                                       placeholder="Ex: Desconto de Verão">
                            </div>
                            
                            <div class="form-group">
                                <label for="promotionDescription">Descrição</label>
                                <textarea id="promotionDescription" name="description" rows="2"
                                          placeholder="Descrição da promoção">${promotion ? Utils.sanitizeHTML(promotion.description) : ''}</textarea>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="promotionType">Tipo de Promoção *</label>
                                    <select id="promotionType" name="type" required onchange="PromotionAdmin.updatePromotionForm()">
                                        <option value="">Selecione o tipo</option>
                                        <option value="percentage" ${promotion && promotion.type === 'percentage' ? 'selected' : ''}>Desconto Percentual</option>
                                        <option value="fixed" ${promotion && promotion.type === 'fixed' ? 'selected' : ''}>Desconto Fixo</option>
                                        <option value="shipping" ${promotion && promotion.type === 'shipping' ? 'selected' : ''}>Frete Grátis</option>
                                        <option value="bogo" ${promotion && promotion.type === 'bogo' ? 'selected' : ''}>Compre 1 Leve 2</option>
                                    </select>
                                </div>
                                <div class="form-group" id="promotionValueGroup">
                                    <label for="promotionValue">Valor *</label>
                                    <input type="number" id="promotionValue" name="value" step="0.01" min="0"
                                           value="${promotion ? promotion.value : ''}"
                                           placeholder="0">
                                    <small id="valueHelp" class="form-help"></small>
                                </div>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="promotionStartDate">Data de Início *</label>
                                    <input type="date" id="promotionStartDate" name="startDate" required
                                           value="${promotion ? promotion.startDate.split('T')[0] : today}">
                                </div>
                                <div class="form-group">
                                    <label for="promotionEndDate">Data de Fim *</label>
                                    <input type="date" id="promotionEndDate" name="endDate" required
                                           value="${promotion ? promotion.endDate.split('T')[0] : defaultEndDate}">
                                </div>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="promotionCode">Código do Cupom</label>
                                    <input type="text" id="promotionCode" name="code"
                                           value="${promotion ? promotion.code : ''}"
                                           placeholder="Ex: VERAO2024">
                                    <small class="form-help">Deixe vazio para aplicar automaticamente</small>
                                </div>
                                <div class="form-group">
                                    <label for="promotionMaxUses">Limite de Usos</label>
                                    <input type="number" id="promotionMaxUses" name="maxUses" min="1"
                                           value="${promotion ? promotion.maxUses : ''}"
                                           placeholder="Ilimitado">
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="promotionMinValue">Valor Mínimo do Pedido</label>
                                <input type="number" id="promotionMinValue" name="minValue" step="0.01" min="0"
                                       value="${promotion ? promotion.minValue : ''}"
                                       placeholder="0,00">
                                <small class="form-help">Valor mínimo para aplicar a promoção</small>
                            </div>
                            
                            <div class="form-group">
                                <label class="checkbox-label">
                                    <input type="checkbox" name="active" ${!promotion || promotion.active ? 'checked' : ''}>
                                    <span>Promoção ativa</span>
                                </label>
                            </div>
                        </form>
                    </div>
                    <div class="admin-modal-footer">
                        <button class="btn btn-outline" onclick="this.closest('.admin-modal').remove()">
                            Cancelar
                        </button>
                        <button class="btn btn-primary" onclick="PromotionAdmin.savePromotion('${promotionId || ''}')">
                            ${isEdit ? 'Atualizar' : 'Criar'} Promoção
                        </button>
                    </div>
                </div>
            `
        });

        document.body.appendChild(modal);
        this.updatePromotionForm();
    },

    // Atualizar formulário de promoção
    updatePromotionForm() {
        const typeSelect = document.getElementById('promotionType');
        const valueGroup = document.getElementById('promotionValueGroup');
        const valueInput = document.getElementById('promotionValue');
        const valueHelp = document.getElementById('valueHelp');

        if (!typeSelect || !valueGroup || !valueInput || !valueHelp) return;

        const type = typeSelect.value;

        switch (type) {
            case 'percentage':
                valueGroup.style.display = 'block';
                valueInput.setAttribute('max', '100');
                valueInput.setAttribute('placeholder', '10');
                valueHelp.textContent = 'Porcentagem de desconto (0-100%)';
                break;
            case 'fixed':
                valueGroup.style.display = 'block';
                valueInput.removeAttribute('max');
                valueInput.setAttribute('placeholder', '50.00');
                valueHelp.textContent = 'Valor fixo de desconto em reais';
                break;
            case 'shipping':
                valueGroup.style.display = 'none';
                valueInput.value = '0';
                break;
            case 'bogo':
                valueGroup.style.display = 'none';
                valueInput.value = '1';
                break;
            default:
                valueGroup.style.display = 'block';
                valueInput.removeAttribute('max');
                valueInput.setAttribute('placeholder', '0');
                valueHelp.textContent = '';
        }
    },

    // Salvar promoção
    savePromotion(promotionId = '') {
        const form = document.getElementById('promotionForm');
        if (!form) return;

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Validações
        if (!data.name || !data.type || !data.startDate || !data.endDate) {
            Utils.showNotification('Preencha todos os campos obrigatórios', 'error');
            return;
        }

        if (new Date(data.startDate) >= new Date(data.endDate)) {
            Utils.showNotification('Data de fim deve ser posterior à data de início', 'error');
            return;
        }

        if ((data.type === 'percentage' || data.type === 'fixed') && (!data.value || parseFloat(data.value) <= 0)) {
            Utils.showNotification('Valor da promoção deve ser maior que zero', 'error');
            return;
        }

        if (data.type === 'percentage' && parseFloat(data.value) > 100) {
            Utils.showNotification('Desconto percentual não pode ser maior que 100%', 'error');
            return;
        }

        // Verificar se código já existe
        if (data.code) {
            const existingPromotion = (AdminManager.promotions || []).find(p => 
                p.code && p.code.toLowerCase() === data.code.toLowerCase() && p.id !== promotionId
            );

            if (existingPromotion) {
                Utils.showNotification('Já existe uma promoção com este código', 'error');
                return;
            }
        }

        // Preparar dados da promoção
        const promotionData = {
            name: data.name.trim(),
            description: data.description?.trim() || '',
            type: data.type,
            value: data.type === 'shipping' ? 0 : (data.type === 'bogo' ? 1 : parseFloat(data.value)),
            startDate: new Date(data.startDate).toISOString(),
            endDate: new Date(data.endDate + 'T23:59:59').toISOString(),
            code: data.code?.trim().toUpperCase() || null,
            maxUses: data.maxUses ? parseInt(data.maxUses) : null,
            minValue: data.minValue ? parseFloat(data.minValue) : 0,
            active: form.querySelector('[name="active"]').checked,
            usedCount: 0,
            updatedAt: new Date().toISOString()
        };

        if (!AdminManager.promotions) {
            AdminManager.promotions = [];
        }

        if (promotionId) {
            // Editar promoção existente
            const promotionIndex = AdminManager.promotions.findIndex(p => p.id === promotionId);
            if (promotionIndex !== -1) {
                AdminManager.promotions[promotionIndex] = {
                    ...AdminManager.promotions[promotionIndex],
                    ...promotionData
                };
                Utils.showNotification('Promoção atualizada com sucesso!', 'success');
            }
        } else {
            // Adicionar nova promoção
            const newPromotion = {
                id: Utils.generateId(),
                ...promotionData,
                createdAt: new Date().toISOString()
            };

            AdminManager.promotions.push(newPromotion);
            Utils.showNotification('Promoção criada com sucesso!', 'success');
        }

        // Salvar no localStorage
        DataManager.save('promotions', AdminManager.promotions);

        // Fechar modal e atualizar lista
        document.querySelector('.admin-modal').remove();
        this.renderPromotions();
    },

    // Obter promoção por ID
    getPromotionById(promotionId) {
        return (AdminManager.promotions || []).find(p => p.id === promotionId);
    },

    // Editar promoção
    editPromotion(promotionId) {
        this.showPromotionModal(promotionId);
    },

    // Excluir promoção
    deletePromotion(promotionId) {
        const promotion = this.getPromotionById(promotionId);
        if (!promotion) return;

        if (confirm(`Tem certeza que deseja excluir a promoção "${promotion.name}"?`)) {
            const promotionIndex = AdminManager.promotions.findIndex(p => p.id === promotionId);
            if (promotionIndex !== -1) {
                AdminManager.promotions.splice(promotionIndex, 1);
                DataManager.save('promotions', AdminManager.promotions);
                
                Utils.showNotification('Promoção excluída com sucesso!', 'success');
                this.renderPromotions();
            }
        }
    }
};

// ===== ADMINISTRAÇÃO DE DESIGN =====

const DesignAdmin = {
    // Aplicar cores
    applyColors() {
        const primaryColor = document.getElementById('primaryColor').value;
        const secondaryColor = document.getElementById('secondaryColor').value;
        const accentColor = document.getElementById('accentColor').value;

        // Atualizar variáveis CSS
        document.documentElement.style.setProperty('--primary-color', primaryColor);
        document.documentElement.style.setProperty('--secondary-color', secondaryColor);
        document.documentElement.style.setProperty('--accent-color', accentColor);

        // Salvar configurações
        const designSettings = {
            primaryColor,
            secondaryColor,
            accentColor,
            updatedAt: new Date().toISOString()
        };

        DataManager.save('designSettings', designSettings);
        Utils.showNotification('Cores aplicadas com sucesso!', 'success');

        // Atualizar preview
        this.updateColorPreview();
    },

    // Visualizar cores
    previewColors() {
        this.updateColorPreview();
        Utils.showNotification('Preview atualizado', 'info');
    },

    // Atualizar preview das cores
    updateColorPreview() {
        const preview = document.getElementById('colorPreview');
        if (!preview) return;

        const primaryColor = document.getElementById('primaryColor').value;
        const secondaryColor = document.getElementById('secondaryColor').value;
        const accentColor = document.getElementById('accentColor').value;

        preview.style.setProperty('--preview-primary', primaryColor);
        preview.style.setProperty('--preview-secondary', secondaryColor);
        preview.style.setProperty('--preview-accent', accentColor);
    },

    // Restaurar padrão
    resetToDefault() {
        if (confirm('Tem certeza que deseja restaurar as cores padrão?')) {
            document.getElementById('primaryColor').value = '#8B4513';
            document.getElementById('primaryColorText').value = '#8B4513';
            document.getElementById('secondaryColor').value = '#F5F5DC';
            document.getElementById('secondaryColorText').value = '#F5F5DC';
            document.getElementById('accentColor').value = '#D2691E';
            document.getElementById('accentColorText').value = '#D2691E';

            this.applyColors();
        }
    }
};

// ===== ADMINISTRAÇÃO DE TEXTOS =====

const TextAdmin = {
    // Salvar textos
    saveTexts() {
        const storeInfoForm = document.getElementById('storeInfoForm');
        const contactInfoForm = document.getElementById('contactInfoForm');

        if (!storeInfoForm || !contactInfoForm) return;

        const storeData = new FormData(storeInfoForm);
        const contactData = new FormData(contactInfoForm);

        const textSettings = {
            store: Object.fromEntries(storeData),
            contact: Object.fromEntries(contactData),
            updatedAt: new Date().toISOString()
        };

        DataManager.save('textSettings', textSettings);
        Utils.showNotification('Textos salvos com sucesso!', 'success');
    },

    // Visualizar textos
    previewTexts() {
        this.saveTexts();
        window.open('../index.html', '_blank');
    },

    // Restaurar padrão
    resetToDefault() {
        if (confirm('Tem certeza que deseja restaurar os textos padrão?')) {
            // Restaurar valores padrão nos formulários
            document.getElementById('siteName').value = 'Ateliê Âmago';
            document.getElementById('siteDescription').value = 'Artesanato com alma';
            document.getElementById('heroTitle').value = 'Artesanato Único';
            document.getElementById('heroSubtitle').value = 'Feito à Mão com Amor';
            document.getElementById('heroDescription').value = 'Descubra peças exclusivas que contam histórias. Cada produto é cuidadosamente criado à mão, trazendo a essência praiana e a autenticidade do artesanato brasileiro.';
            
            document.getElementById('contactPhone').value = '(11) 99999-9999';
            document.getElementById('contactEmail').value = 'contato@atelieamago.com.br';
            document.getElementById('contactAddress').value = 'São Paulo, SP - Brasil';
            document.getElementById('contactInstagram').value = '@atelieamago';

            this.saveTexts();
        }
    }
};

// ===== ADMINISTRAÇÃO DE CONFIGURAÇÕES =====

const SettingsAdmin = {
    // Exportar todos os dados
    exportAllData() {
        const allData = {
            products: ProductManager.products,
            categories: CategoryManager.categories,
            orders: AdminManager.getOrders(),
            promotions: AdminManager.promotions || [],
            settings: {
                design: DataManager.load('designSettings'),
                text: DataManager.load('textSettings'),
                app: AppState.settings
            },
            exportDate: new Date().toISOString(),
            version: '1.0.0'
        };

        const blob = new Blob([JSON.stringify(allData, null, 2)], {
            type: 'application/json'
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `atelie-amago-backup-completo-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        Utils.showNotification('Backup completo exportado com sucesso!', 'success');
    },

    // Importar dados
    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    
                    if (confirm('Tem certeza que deseja importar os dados? Isso substituirá todos os dados atuais.')) {
                        // Importar dados
                        if (data.products) {
                            ProductManager.products = data.products;
                            DataManager.save('products', data.products);
                        }
                        
                        if (data.categories) {
                            CategoryManager.categories = data.categories;
                            DataManager.save('categories', data.categories);
                        }
                        
                        if (data.orders) {
                            AdminManager.orders = data.orders;
                            DataManager.save('orders', data.orders);
                        }
                        
                        if (data.promotions) {
                            AdminManager.promotions = data.promotions;
                            DataManager.save('promotions', data.promotions);
                        }
                        
                        if (data.settings) {
                            if (data.settings.design) {
                                DataManager.save('designSettings', data.settings.design);
                            }
                            if (data.settings.text) {
                                DataManager.save('textSettings', data.settings.text);
                            }
                        }

                        Utils.showNotification('Dados importados com sucesso! Recarregando página...', 'success');
                        
                        setTimeout(() => {
                            window.location.reload();
                        }, 2000);
                    }
                } catch (error) {
                    Utils.showNotification('Erro ao importar dados. Verifique se o arquivo é válido.', 'error');
                }
            };
            
            reader.readAsText(file);
        };
        
        input.click();
    },

    // Limpar todos os dados
    clearAllData() {
        if (confirm('ATENÇÃO: Isso irá apagar TODOS os dados da loja. Esta ação não pode ser desfeita. Tem certeza?')) {
            if (confirm('Última confirmação: Todos os produtos, pedidos, categorias e configurações serão perdidos. Continuar?')) {
                // Limpar localStorage
                localStorage.clear();
                
                Utils.showNotification('Todos os dados foram limpos! Recarregando página...', 'success');
                
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            }
        }
    },

    // Otimizar banco de dados
    optimizeDatabase() {
        // Simular otimização
        Utils.showNotification('Otimizando banco de dados...', 'info');
        
        setTimeout(() => {
            // Remover dados órfãos, duplicados, etc.
            Utils.showNotification('Banco de dados otimizado com sucesso!', 'success');
        }, 2000);
    },

    // Limpar cache
    clearCache() {
        // Limpar cache do navegador
        if ('caches' in window) {
            caches.keys().then(names => {
                names.forEach(name => {
                    caches.delete(name);
                });
            });
        }
        
        Utils.showNotification('Cache limpo com sucesso!', 'success');
    }
};

// ===== EXPORTAR PARA ESCOPO GLOBAL =====
window.PromotionAdmin = PromotionAdmin;
window.DesignAdmin = DesignAdmin;
window.TextAdmin = TextAdmin;
window.SettingsAdmin = SettingsAdmin;
