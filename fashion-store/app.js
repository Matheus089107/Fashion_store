/**
 * FASHION STORE - Lógica de Integração
 * API: Platzi Fake Store
 */

const BASE_URL = 'https://api.escuelajs.co/api/v1';

// Inicia a lógica assim que o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    console.log("Fashion Store: scripts carregados.");
    
    // 1. Inicializa funções globais e tema
    initGlobalLogic();
    
    // 2. Roteamento baseado no URL
    const path = window.location.pathname;

    if (path.includes('index.html') || path.endsWith('/') || path === '') {
        loadFeaturedProducts();
    } else if (path.includes('menu.html')) {
        loadCatalog();
        loadCategories();
    } else if (path.includes('detail.html')) {
        loadProductDetails();
    }
});

/* ==========================================================================
   CONFIGURAÇÕES GLOBAIS (Obrigatório para o seu HTML sem alterações)
   ========================================================================== */
function initGlobalLogic() {
    // Expõe a função para o botão 🌓 funcionar (onclick do HTML)
    window.toggleTheme = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    };

    // Expõe a função para o filtro de categorias (onchange do HTML)
    window.filterProducts = (categoryId) => {
        loadCatalog(categoryId);
    };

    // Aplica o tema guardado no localStorage
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

/* ==========================================================================
   1. PÁGINA INICIAL (Featured)
   ========================================================================== */
async function loadFeaturedProducts() {
    try {
        const response = await fetch(`${BASE_URL}/products?offset=0&limit=3`);
        const products = await response.json();
        renderProducts(products, 'featured-list');
    } catch (error) {
        console.error("Erro ao carregar destaques:", error);
    }
}

/* ==========================================================================
   2. CATÁLOGO E CATEGORIAS
   ========================================================================== */
async function loadCatalog(categoryId = null) {
    try {
        let url = `${BASE_URL}/products`;
        if (categoryId && categoryId !== "") {
            url = `${BASE_URL}/products/?categoryId=${categoryId}`;
        }
        
        const response = await fetch(url);
        const products = await response.json();
        renderProducts(products, 'products-list');
    } catch (error) {
        console.error("Erro ao carregar catálogo:", error);
    }
}

async function loadCategories() {
    try {
        const response = await fetch(`${BASE_URL}/categories`);
        const categories = await response.json();
        const select = document.getElementById('category-filter');
        
        if (!select) return;

        // Limpa e preenche as opções dinâmicas
        select.innerHTML = '<option value="">Todas as Categorias</option>';
        categories.slice(0, 5).forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error("Erro ao carregar categorias:", error);
    }
}

/* ==========================================================================
   3. DETALHES DO PRODUTO
   ========================================================================== */
async function loadProductDetails() {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');

    if (!productId) return;

    try {
        const response = await fetch(`${BASE_URL}/products/${productId}`);
        const product = await response.json();

        // Seletores baseados nas classes do teu HTML
        const img = document.querySelector('.detail-img');
        const title = document.querySelector('.detail-info h1');
        const price = document.querySelector('.detail-price');
        const desc = document.querySelector('.detail-description');
        const catLabel = document.querySelector('.card-category');
        if (img) img.src = product.images[0];
        if (title) title.textContent = product.title;
        if (price) price.textContent = `R$ ${product.price.toFixed(2)}`;
        if (desc) desc.textContent = product.description;
        if (catLabel) catLabel.textContent = `Categoria: ${product.category.name}`;
        
        // Ativa o botão de compra que vem desativado por padrão
        const btn = document.querySelector('.btn-primary');
        if (btn) btn.disabled = false;

    } catch (error) {
        console.error("Erro ao carregar detalhes:", error);
    }
}

/* ==========================================================================
   AUXILIAR: RENDERIZAÇÃO DE CARDS
   ========================================================================== */
function renderProducts(products, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = ''; // Remove o placeholder de carregamento

    products.forEach(product => {
       
        const cardHTML = `
            <article class="card">
              <div class="card-img-wrapper">
                <img src="${product.images[0]}" alt="${product.title}" class="card-img" 
                     onerror="this.onerror=null;this.src='https://placehold.co/600x400?text=Fashion+Store'">
              </div>
              <div class="card-content">
                <span class="card-category">${product.category.name}</span>
                <h3 class="card-title">${product.title}</h3>
                <div class="card-footer">
                  <span class="card-price">R$ ${product.price}</span>
                  <a href="detail.html?id=${product.id}" class="btn-primary btn-small">Ver Detalhes</a>
                </div>
              </div>
            </article>
        `;
        container.innerHTML += cardHTML;
    });
}