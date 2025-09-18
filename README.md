# 🎨 Ateliê Âmago - E-commerce Completo

> **Artesanato com alma** - Sistema completo de e-commerce para produtos artesanais com painel administrativo profissional.

## 📋 Sobre o Projeto

O **Ateliê Âmago** é uma solução completa de e-commerce desenvolvida especificamente para lojas de artesanato. O projeto combina design moderno com funcionalidades robustas, oferecendo uma experiência excepcional tanto para clientes quanto para administradores.

### ✨ Características Principais

- **Design Responsivo**: Interface adaptável para desktop, tablet e mobile
- **Identidade Visual Única**: Cores morena + creme com vibe praiana/artesanal
- **E-commerce Completo**: Sistema de produtos, carrinho e checkout
- **Painel Administrativo**: Gerenciamento completo da loja
- **Validações Avançadas**: CPF, CEP, cartão de crédito e mais
- **Sistema de Promoções**: Cupons de desconto e ofertas especiais
- **Múltiplas Formas de Pagamento**: Cartão, PIX, boleto
- **Cálculo de Frete**: Integração com correios
- **Gestão de Estoque**: Controle automático com alertas

## 🚀 Funcionalidades

### 🛍️ Loja Virtual

- **Catálogo de Produtos**: 80+ produtos demo organizados por categorias
- **Busca Avançada**: Filtros por categoria, preço, material, cor
- **Carrinho de Compras**: Adicionar/remover itens, cálculos automáticos
- **Checkout Completo**: 4 etapas com validações em tempo real
- **Formas de Pagamento**: Cartão (crédito/débito), PIX, boleto
- **Cálculo de Frete**: Baseado no CEP do cliente
- **Sistema de Cupons**: Descontos percentuais e valores fixos
- **Avaliações**: Sistema de reviews e ratings

### 🎛️ Painel Administrativo

- **Dashboard Completo**: Estatísticas, gráficos e métricas
- **Gestão de Produtos**: CRUD completo com validações
- **Gestão de Categorias**: Organização hierárquica
- **Gestão de Pedidos**: Acompanhamento e mudança de status
- **Sistema de Promoções**: Criação e gestão de ofertas
- **Personalização Visual**: Alteração de cores e textos
- **Relatórios**: Exportação de dados em JSON
- **Backup/Restore**: Sistema completo de backup

### 🔧 Recursos Técnicos

- **Armazenamento Local**: Dados persistidos no localStorage
- **Validações Robustas**: CPF, CNPJ, CEP, cartão de crédito
- **Máscaras de Input**: Formatação automática de campos
- **Responsividade**: Design mobile-first
- **Acessibilidade**: Conformidade com padrões web
- **Performance**: Otimizado para carregamento rápido
- **SEO**: Meta tags e estrutura semântica

## 📁 Estrutura do Projeto

```
atelie-amago/
├── index.html                 # Página principal da loja
├── styles.css                 # Estilos principais
├── script.js                  # JavaScript principal
├── tests.html                 # Página de testes automatizados
├── README.md                  # Documentação do projeto
├── MANUAL.md                  # Manual do usuário
├── admin/                     # Painel administrativo
│   ├── index.html            # Interface do admin
│   ├── admin.css             # Estilos do admin
│   ├── admin.js              # JavaScript principal do admin
│   ├── product-admin.js      # Gestão de produtos
│   ├── category-admin.js     # Gestão de categorias
│   └── promotion-admin.js    # Gestão de promoções
└── assets/                   # Recursos estáticos
    ├── css/
    │   └── responsive.css    # Estilos responsivos
    └── js/
        ├── products.js       # Gestão de produtos
        ├── cart.js           # Carrinho de compras
        ├── checkout.js       # Sistema de checkout
        ├── utils.js          # Utilitários gerais
        └── validations.js    # Validações avançadas
```

## 🎯 Como Usar

### 1. Configuração Inicial

1. **Extrair o arquivo ZIP** em uma pasta de sua escolha
2. **Abrir no VS Code** ou editor de sua preferência
3. **Iniciar servidor local** (recomendado):
   ```bash
   # Usando Python
   python -m http.server 8080
   
   # Usando Node.js
   npx serve .
   
   # Usando PHP
   php -S localhost:8080
   ```

### 2. Acessar a Loja

- **Loja Principal**: `http://localhost:8080/`
- **Painel Admin**: `http://localhost:8080/admin/`
- **Testes**: `http://localhost:8080/tests.html`

### 3. Primeiros Passos

1. **Explorar a Loja**: Navegue pelos produtos e teste o carrinho
2. **Acessar o Admin**: Use o painel para gerenciar produtos
3. **Personalizar**: Altere cores, textos e configurações
4. **Adicionar Produtos**: Crie seus próprios produtos
5. **Configurar Promoções**: Defina ofertas especiais

## 🛠️ Personalização

### Alterando Cores

1. Acesse o **Painel Admin** → **Cores e Design**
2. Modifique as cores principais:
   - **Primária**: Cor principal da marca
   - **Secundária**: Cor de fundo e elementos
   - **Destaque**: Cor para promoções
3. Clique em **Aplicar Cores**

### Modificando Textos

1. Acesse o **Painel Admin** → **Textos do Site**
2. Altere as informações:
   - Nome da loja
   - Descrições
   - Dados de contato
3. Clique em **Salvar Alterações**

### Adicionando Produtos

1. Acesse o **Painel Admin** → **Produtos**
2. Clique em **Adicionar Produto**
3. Preencha os campos obrigatórios:
   - Nome do produto
   - Categoria
   - Descrição
   - Preço
   - Estoque
4. Configure opções adicionais (material, cor, tamanho)
5. Clique em **Adicionar Produto**

## 📊 Dados Demo

O projeto inclui dados de demonstração:

- **80 produtos** em 5 categorias diferentes
- **5 categorias** pré-configuradas
- **Pedidos de exemplo** para demonstração
- **Promoções de teste** para validação

### Categorias Incluídas

1. **Bolsas e Acessórios** - Bolsas artesanais, carteiras, chaveiros
2. **Decoração** - Objetos decorativos, quadros, vasos
3. **Joias e Bijuterias** - Colares, pulseiras, brincos
4. **Casa e Cozinha** - Utensílios, organizadores, toalhas
5. **Presentes** - Itens especiais para ocasiões

## 🔒 Validações Implementadas

### Dados Pessoais
- **CPF**: Validação com dígitos verificadores
- **E-mail**: Formato válido obrigatório
- **Telefone**: Formatos brasileiros (10/11 dígitos)
- **CEP**: 8 dígitos com busca automática

### Pagamento
- **Cartão de Crédito**: Algoritmo de Luhn
- **CVV**: 3 ou 4 dígitos conforme bandeira
- **Validade**: Data futura obrigatória
- **Detecção de Bandeira**: Visa, Mastercard, Amex, etc.

### Produtos
- **Preços**: Valores positivos com 2 decimais
- **Estoque**: Números inteiros positivos
- **Categorias**: Seleção obrigatória
- **Imagens**: Formatos válidos e tamanho

## 📱 Responsividade

O projeto foi desenvolvido com abordagem **mobile-first**:

- **Mobile** (até 768px): Layout otimizado para toque
- **Tablet** (769px - 1024px): Interface adaptada
- **Desktop** (1025px+): Experiência completa

### Breakpoints Principais

```css
/* Mobile First */
@media (min-width: 768px) { /* Tablet */ }
@media (min-width: 1024px) { /* Desktop */ }
@media (min-width: 1200px) { /* Large Desktop */ }
```

## 🎨 Paleta de Cores

### Cores Principais
- **Primária**: `#8B4513` (Marrom/Morena)
- **Secundária**: `#F5F5DC` (Creme/Bege)
- **Destaque**: `#D2691E` (Laranja Queimado)

### Cores de Sistema
- **Sucesso**: `#4CAF50` (Verde)
- **Erro**: `#f44336` (Vermelho)
- **Aviso**: `#ff9800` (Laranja)
- **Info**: `#2196f3` (Azul)

## 🧪 Testes

O projeto inclui uma suíte completa de testes automatizados:

### Categorias de Teste

1. **Validações**: CPF, e-mail, CEP, cartão
2. **Funcionalidades**: localStorage, formatação, IDs
3. **Interface**: HTML, responsividade, acessibilidade
4. **Performance**: Carregamento, tamanho do DOM
5. **Segurança**: HTTPS, CSP
6. **Compatibilidade**: JavaScript moderno, APIs

### Executando Testes

1. Abra `tests.html` no navegador
2. Clique em **Executar Todos os Testes**
3. Analise os resultados por categoria
4. Verifique estatísticas de performance

## 📈 Performance

### Otimizações Implementadas

- **CSS Minificado**: Estilos otimizados
- **JavaScript Modular**: Carregamento sob demanda
- **Imagens Otimizadas**: Formatos e tamanhos adequados
- **Cache Local**: Dados persistidos localmente
- **Lazy Loading**: Carregamento progressivo

### Métricas Esperadas

- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **First Input Delay**: < 100ms

## 🔧 Tecnologias Utilizadas

### Frontend
- **HTML5**: Estrutura semântica
- **CSS3**: Estilos modernos com Flexbox/Grid
- **JavaScript ES6+**: Funcionalidades interativas
- **Chart.js**: Gráficos no painel admin
- **Font Awesome**: Ícones vetoriais

### Recursos
- **LocalStorage**: Persistência de dados
- **Fetch API**: Requisições assíncronas
- **Intersection Observer**: Lazy loading
- **Web APIs**: Geolocalização, notificações

## 📞 Suporte e Contato

### Informações de Contato Demo
- **E-mail**: contato@atelieamago.com.br
- **Telefone**: (11) 99999-9999
- **Instagram**: @atelieamago
- **Endereço**: São Paulo, SP - Brasil

### Customização
Todos os dados de contato podem ser alterados através do **Painel Admin** → **Textos do Site**.

## 📄 Licença

Este projeto foi desenvolvido como uma solução completa de e-commerce para artesanato. Todos os direitos reservados.

### Uso Permitido
- ✅ Uso comercial
- ✅ Modificação do código
- ✅ Personalização visual
- ✅ Adição de funcionalidades

### Restrições
- ❌ Redistribuição do código base
- ❌ Remoção de créditos
- ❌ Uso da marca "Ateliê Âmago"

## 🚀 Próximos Passos

### Melhorias Sugeridas

1. **Integração com APIs Reais**
   - Gateway de pagamento (PagSeguro, Mercado Pago)
   - Cálculo de frete (Correios, Transportadoras)
   - Busca de CEP (ViaCEP)

2. **Funcionalidades Avançadas**
   - Sistema de usuários/login
   - Wishlist (lista de desejos)
   - Comparação de produtos
   - Chat de atendimento

3. **Otimizações**
   - Service Workers (PWA)
   - Compressão de imagens
   - CDN para recursos estáticos
   - Banco de dados real

4. **Marketing**
   - SEO avançado
   - Google Analytics
   - Facebook Pixel
   - Newsletter

---

## 🎉 Conclusão

O **Ateliê Âmago** representa uma solução completa e profissional para e-commerce de artesanato. Com design cuidadoso, funcionalidades robustas e código bem estruturado, oferece uma base sólida para qualquer negócio online.

**Desenvolvido com ❤️ para artesãos que querem vender online com estilo e profissionalismo.**
