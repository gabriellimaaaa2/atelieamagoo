# 📖 Manual do Usuário - Ateliê Âmago

> Guia completo para usar e administrar sua loja virtual de artesanato

## 🎯 Índice

1. [Primeiros Passos](#-primeiros-passos)
2. [Navegando na Loja](#-navegando-na-loja)
3. [Painel Administrativo](#-painel-administrativo)
4. [Gerenciando Produtos](#-gerenciando-produtos)
5. [Gerenciando Pedidos](#-gerenciando-pedidos)
6. [Configurações e Personalização](#-configurações-e-personalização)
7. [Solução de Problemas](#-solução-de-problemas)
8. [Dicas e Melhores Práticas](#-dicas-e-melhores-práticas)

---

## 🚀 Primeiros Passos

### Configuração Inicial

1. **Extrair o Projeto**
   - Descompacte o arquivo ZIP em uma pasta de sua escolha
   - Mantenha a estrutura de pastas intacta

2. **Abrir no Editor**
   - Recomendamos o **Visual Studio Code**
   - Abra a pasta completa do projeto

3. **Iniciar Servidor Local**
   ```bash
   # Opção 1: Python (mais comum)
   python -m http.server 8080
   
   # Opção 2: Node.js
   npx serve .
   
   # Opção 3: PHP
   php -S localhost:8080
   ```

4. **Acessar a Loja**
   - Loja: `http://localhost:8080/`
   - Admin: `http://localhost:8080/admin/`

### Primeiro Acesso

Ao acessar pela primeira vez, a loja já vem com:
- ✅ 80 produtos de demonstração
- ✅ 5 categorias configuradas
- ✅ Dados de exemplo para testes
- ✅ Configurações padrão aplicadas

---

## 🛍️ Navegando na Loja

### Página Principal

A página inicial apresenta:

1. **Header (Cabeçalho)**
   - Logo da loja
   - Menu de navegação
   - Busca de produtos
   - Carrinho de compras

2. **Hero Section**
   - Título principal
   - Descrição da loja
   - Botão de call-to-action

3. **Produtos em Destaque**
   - Produtos marcados como "featured"
   - Carrossel interativo
   - Preços e avaliações

4. **Categorias**
   - Grid com todas as categorias
   - Contador de produtos por categoria
   - Links diretos para filtros

5. **Catálogo Completo**
   - Todos os produtos disponíveis
   - Filtros por categoria, preço, etc.
   - Paginação automática

### Busca e Filtros

#### Busca por Texto
- Digite qualquer termo na barra de busca
- Busca em: nome, descrição, tags, material, cor
- Resultados em tempo real

#### Filtros Disponíveis
- **Categoria**: Filtra por tipo de produto
- **Preço**: Faixa de valores (mín/máx)
- **Material**: Tipo de material usado
- **Cor**: Cor predominante
- **Avaliação**: Produtos com nota mínima

#### Ordenação
- Mais relevantes
- Menor preço
- Maior preço
- Mais vendidos
- Melhor avaliados
- Mais recentes

### Página do Produto

Cada produto possui:

1. **Galeria de Imagens**
   - Imagem principal
   - Miniaturas para navegação
   - Zoom ao passar o mouse

2. **Informações Básicas**
   - Nome do produto
   - Preço atual e original
   - Desconto (se houver)
   - Avaliação e número de reviews

3. **Detalhes Técnicos**
   - Descrição completa
   - Material utilizado
   - Dimensões/tamanho
   - Peso
   - Cor disponível

4. **Ações**
   - Seletor de quantidade
   - Botão "Adicionar ao Carrinho"
   - Botão "Comprar Agora"
   - Compartilhar produto

### Carrinho de Compras

#### Adicionando Produtos
1. Clique em "Adicionar ao Carrinho" na página do produto
2. Ou use "Comprar Agora" para ir direto ao checkout
3. Ajuste a quantidade conforme necessário

#### Gerenciando o Carrinho
- **Ver Carrinho**: Clique no ícone do carrinho
- **Alterar Quantidade**: Use os botões +/-
- **Remover Item**: Clique no ícone da lixeira
- **Limpar Carrinho**: Botão "Limpar Carrinho"

#### Informações Exibidas
- Lista de produtos selecionados
- Quantidade de cada item
- Preço unitário e total por item
- Subtotal geral
- Estimativa de frete
- Total final

---

## 🎛️ Painel Administrativo

### Acessando o Admin

1. Vá para `http://localhost:8080/admin/`
2. A interface carregará automaticamente
3. Não há sistema de login (versão demo)

### Dashboard Principal

O dashboard oferece uma visão geral:

#### Estatísticas Rápidas
- **Total de Produtos**: Quantidade cadastrada
- **Total de Pedidos**: Pedidos realizados
- **Receita Total**: Soma de todos os pedidos
- **Estoque Baixo**: Produtos com ≤4 unidades

#### Gráficos
- **Vendas dos Últimos 7 Dias**: Gráfico de linha
- **Produtos por Categoria**: Gráfico de rosca

#### Atividade Recente
- Últimos pedidos realizados
- Produtos com estoque baixo
- Ações administrativas

#### Ações Rápidas
- Novo Produto
- Nova Categoria
- Nova Promoção
- Exportar Dados

### Navegação do Admin

O menu lateral contém:

1. **Dashboard** - Visão geral
2. **Produtos** - Gestão do catálogo
3. **Categorias** - Organização dos produtos
4. **Pedidos** - Acompanhamento de vendas
5. **Promoções** - Ofertas e cupons
6. **Cores e Design** - Personalização visual
7. **Textos do Site** - Conteúdo da loja
8. **Configurações** - Backup e manutenção

---

## 📦 Gerenciando Produtos

### Listagem de Produtos

A tela de produtos mostra:
- Tabela com todos os produtos
- Filtros por categoria e estoque
- Busca por nome/descrição
- Paginação automática

#### Colunas da Tabela
- **Produto**: Nome, descrição e ID
- **Categoria**: Categoria do produto
- **Preço**: Valor atual e desconto
- **Estoque**: Quantidade disponível
- **Status**: Ativo/Inativo
- **Ações**: Visualizar, Editar, Excluir

### Adicionando Produtos

1. **Clique em "Adicionar Produto"**
2. **Preencha os campos obrigatórios:**
   - Nome do produto
   - Categoria (deve existir)
   - Descrição
   - Preço
   - Estoque

3. **Campos opcionais:**
   - Material
   - Cor
   - Tamanho
   - Peso
   - Tags (separadas por vírgula)

4. **Opções especiais:**
   - ☑️ Produto em destaque
   - ☑️ Produto novo
   - ☑️ Mais vendido

5. **Clique em "Adicionar Produto"**

### Editando Produtos

1. **Na listagem, clique no ícone de editar (✏️)**
2. **Modifique os campos desejados**
3. **Clique em "Atualizar Produto"**

### Visualizando Produtos

1. **Clique no ícone de visualizar (👁️)**
2. **Veja todos os detalhes do produto**
3. **Opção de editar diretamente**

### Excluindo Produtos

1. **Clique no ícone de excluir (🗑️)**
2. **Confirme a exclusão**
3. **O produto será removido permanentemente**

⚠️ **Atenção**: A exclusão é irreversível!

### Gerenciamento de Estoque

#### Atualizando Estoque
- Edite o produto e altere a quantidade
- Ou use a edição rápida na listagem

#### Alertas de Estoque Baixo
- Produtos com ≤4 unidades aparecem em vermelho
- Notificação no dashboard
- Badge no menu lateral

#### Status dos Produtos
- **Ativo**: Estoque > 0
- **Inativo**: Estoque = 0

---

## 🛒 Gerenciando Pedidos

### Listagem de Pedidos

A tela de pedidos exibe:
- Número do pedido
- Nome do cliente
- Data do pedido
- Valor total
- Status atual
- Ações disponíveis

### Status dos Pedidos

1. **Pendente** - Aguardando pagamento
2. **Pago** - Pagamento confirmado
3. **Enviado** - Produto despachado
4. **Entregue** - Pedido finalizado
5. **Cancelado** - Pedido cancelado

### Visualizando Pedidos

Ao clicar em "Visualizar", você vê:

#### Dados do Cliente
- Nome completo
- E-mail e telefone
- CPF

#### Endereço de Entrega
- Rua, número, complemento
- Bairro, cidade, estado
- CEP

#### Itens do Pedido
- Lista de produtos
- Quantidade de cada item
- Preço unitário e total

#### Resumo Financeiro
- Subtotal dos produtos
- Valor do frete
- Desconto aplicado
- Total final

#### Forma de Pagamento
- Método escolhido
- Parcelas (se cartão)

### Atualizando Status

1. **Clique em "Atualizar Status"**
2. **Selecione o novo status**
3. **Adicione observações (opcional)**
4. **Confirme a alteração**

### Filtrando Pedidos

Use o filtro de status para ver apenas:
- Todos os pedidos
- Pendentes
- Pagos
- Enviados
- Entregues
- Cancelados

---

## 🏷️ Gerenciando Categorias

### Listagem de Categorias

Visualização em cards mostrando:
- Nome da categoria
- Descrição
- Número de produtos
- Status (Ativa/Inativa)

### Criando Categorias

1. **Clique em "Adicionar Categoria"**
2. **Preencha os campos:**
   - Nome da categoria (obrigatório)
   - Descrição (opcional)
   - Status ativo/inativo

3. **Clique em "Criar Categoria"**

### Editando Categorias

1. **Clique em "Editar" no card da categoria**
2. **Modifique os dados**
3. **Clique em "Atualizar Categoria"**

### Excluindo Categorias

⚠️ **Importante**: Só é possível excluir categorias sem produtos.

1. **Clique em "Excluir"**
2. **Confirme a exclusão**

Se houver produtos na categoria, você deve:
1. Mover os produtos para outra categoria
2. Ou excluir os produtos primeiro

---

## 🎁 Gerenciando Promoções

### Tipos de Promoção

1. **Desconto Percentual** - Ex: 20% off
2. **Desconto Fixo** - Ex: R$ 50 off
3. **Frete Grátis** - Sem custo de envio
4. **Compre 1 Leve 2** - Oferta especial

### Criando Promoções

1. **Clique em "Nova Promoção"**
2. **Preencha os dados básicos:**
   - Nome da promoção
   - Descrição
   - Tipo de promoção
   - Valor (conforme o tipo)

3. **Configure o período:**
   - Data de início
   - Data de fim

4. **Opções avançadas:**
   - Código do cupom (opcional)
   - Limite de usos
   - Valor mínimo do pedido

5. **Clique em "Criar Promoção"**

### Códigos de Cupom

#### Com Código
- Cliente deve digitar o código
- Útil para campanhas específicas
- Controle maior sobre o uso

#### Sem Código
- Aplicação automática
- Baseado nas regras definidas
- Mais conveniente para o cliente

### Monitorando Promoções

Cada promoção mostra:
- Status (Ativa/Inativa)
- Período de validade
- Número de usos
- Limite configurado

---

## 🎨 Configurações e Personalização

### Cores e Design

#### Alterando a Paleta
1. **Acesse "Cores e Design"**
2. **Modifique as cores:**
   - **Primária**: Cor principal da marca
   - **Secundária**: Fundos e elementos
   - **Destaque**: Promoções e botões

3. **Use o preview para visualizar**
4. **Clique em "Aplicar Cores"**

#### Restaurando Padrão
- Clique em "Restaurar Padrão"
- Confirme a ação
- As cores originais serão restauradas

### Textos do Site

#### Informações da Loja
- Nome da loja
- Descrição/slogan
- Título principal
- Subtítulo
- Descrição da hero section

#### Dados de Contato
- Telefone
- E-mail
- Endereço
- Instagram

#### Salvando Alterações
1. **Modifique os textos desejados**
2. **Clique em "Salvar Alterações"**
3. **Use "Visualizar no Site" para conferir**

### Backup e Restauração

#### Exportando Dados
1. **Acesse "Configurações"**
2. **Clique em "Exportar Todos os Dados"**
3. **Arquivo JSON será baixado**

#### Importando Dados
1. **Clique em "Importar Dados"**
2. **Selecione o arquivo JSON**
3. **Confirme a importação**

⚠️ **Atenção**: A importação substitui todos os dados atuais!

#### Limpando Dados
- Use "Limpar Todos os Dados" com cuidado
- Ação irreversível
- Remove produtos, pedidos, configurações

---

## 🔧 Solução de Problemas

### Problemas Comuns

#### 1. Site não carrega
**Possíveis causas:**
- Servidor local não iniciado
- Porta ocupada
- Arquivos corrompidos

**Soluções:**
- Verifique se o servidor está rodando
- Tente outra porta (8081, 3000, etc.)
- Re-extraia o arquivo ZIP

#### 2. Dados não salvam
**Possíveis causas:**
- LocalStorage desabilitado
- Navegador em modo privado
- Espaço insuficiente

**Soluções:**
- Use navegador normal (não privado)
- Limpe o cache do navegador
- Verifique configurações de privacidade

#### 3. Layout quebrado
**Possíveis causas:**
- CSS não carregou
- JavaScript com erro
- Arquivos faltando

**Soluções:**
- Recarregue a página (F5)
- Verifique o console do navegador
- Confirme integridade dos arquivos

#### 4. Produtos não aparecem
**Possíveis causas:**
- Dados não carregaram
- Filtros muito restritivos
- Erro no JavaScript

**Soluções:**
- Recarregue a página
- Limpe os filtros
- Verifique o console

### Verificando Erros

#### Console do Navegador
1. **Pressione F12**
2. **Vá para a aba "Console"**
3. **Procure por mensagens de erro (em vermelho)**
4. **Anote a mensagem para investigação**

#### Rede (Network)
1. **Na aba "Network" do F12**
2. **Recarregue a página**
3. **Verifique se todos os arquivos carregaram**
4. **Procure por status 404 ou 500**

### Restaurando Funcionamento

#### Reset Completo
1. **Limpe o localStorage:**
   ```javascript
   localStorage.clear();
   ```
2. **Recarregue a página**
3. **Os dados demo serão restaurados**

#### Backup de Emergência
- Sempre mantenha um backup dos dados
- Exporte regularmente via admin
- Guarde o arquivo ZIP original

---

## 💡 Dicas e Melhores Práticas

### Para Administradores

#### Gestão de Produtos
- ✅ Use descrições detalhadas e atrativas
- ✅ Mantenha fotos de qualidade
- ✅ Organize bem as categorias
- ✅ Monitore o estoque regularmente
- ✅ Use tags relevantes para busca

#### Gestão de Pedidos
- ✅ Atualize status rapidamente
- ✅ Comunique-se com os clientes
- ✅ Mantenha histórico organizado
- ✅ Monitore métricas de venda

#### Promoções Efetivas
- ✅ Crie senso de urgência (prazo limitado)
- ✅ Use códigos fáceis de lembrar
- ✅ Monitore o uso das promoções
- ✅ Teste diferentes tipos de desconto

### Para Desenvolvedores

#### Customização
- ✅ Mantenha backup antes de modificar
- ✅ Teste em diferentes navegadores
- ✅ Valide responsividade
- ✅ Otimize performance

#### Integração
- ✅ Use APIs reais para produção
- ✅ Implemente autenticação
- ✅ Configure SSL/HTTPS
- ✅ Monitore logs de erro

### Otimização de Performance

#### Imagens
- Use formatos otimizados (WebP, JPEG)
- Comprima sem perder qualidade
- Implemente lazy loading
- Use CDN quando possível

#### Código
- Minifique CSS e JavaScript
- Use cache do navegador
- Otimize consultas de dados
- Monitore métricas Core Web Vitals

### SEO e Marketing

#### Conteúdo
- Use títulos descritivos
- Adicione meta descriptions
- Implemente dados estruturados
- Otimize URLs

#### Redes Sociais
- Configure Open Graph
- Adicione botões de compartilhamento
- Integre com Instagram
- Use pixels de conversão

---

## 📞 Suporte

### Recursos de Ajuda

1. **Documentação Técnica**: README.md
2. **Este Manual**: MANUAL.md
3. **Testes Automatizados**: tests.html
4. **Console do Navegador**: F12

### Informações Técnicas

- **Versão**: 1.0.0
- **Compatibilidade**: Navegadores modernos
- **Tecnologias**: HTML5, CSS3, JavaScript ES6+
- **Armazenamento**: LocalStorage

### Contato Demo

- **E-mail**: contato@atelieamago.com.br
- **Telefone**: (11) 99999-9999
- **Instagram**: @atelieamago

---

## 🎉 Conclusão

Este manual cobriu todos os aspectos principais do **Ateliê Âmago**. Com essas informações, você deve conseguir:

- ✅ Configurar e usar a loja
- ✅ Gerenciar produtos e pedidos
- ✅ Personalizar a aparência
- ✅ Resolver problemas comuns
- ✅ Otimizar a performance

**Lembre-se**: Este é um projeto demo com dados fictícios. Para uso em produção, considere implementar:

- Sistema de autenticação
- Gateway de pagamento real
- Banco de dados robusto
- Hospedagem profissional
- Certificado SSL
- Backup automático

**Boa sorte com sua loja virtual! 🚀**
