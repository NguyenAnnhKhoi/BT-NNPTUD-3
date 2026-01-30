// API Configuration
const API_URL = 'https://api.escuelajs.co/api/v1/products';

// State management
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let pageSize = 10;
let currentSort = null;

// DOM Elements
const searchInput = document.getElementById('searchInput');
const tableBody = document.getElementById('tableBody');
const pageSizeSelect = document.getElementById('pageSize');
const paginationInfo = document.getElementById('paginationInfo');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const sortPriceAsc = document.getElementById('sortPriceAsc');
const sortPriceDesc = document.getElementById('sortPriceDesc');
const sortNameAsc = document.getElementById('sortNameAsc');
const sortNameDesc = document.getElementById('sortNameDesc');

// Fetch all products from API
async function getAllProducts() {
    try {
        showLoading();
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        allProducts = data;
        filteredProducts = [...allProducts];
        
        renderTable();
    } catch (error) {
        console.error('Error fetching products:', error);
        showError('Không thể tải dữ liệu. Vui lòng thử lại sau!');
    }
}

// Show loading state
function showLoading() {
    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="loading">Đang tải dữ liệu...</td>
        </tr>
    `;
}

// Show error message
function showError(message) {
    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="no-data">${message}</td>
        </tr>
    `;
}

// Render table with current data
function renderTable() {
    if (filteredProducts.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="no-data">Không tìm thấy sản phẩm nào!</td>
            </tr>
        `;
        updatePagination();
        return;
    }

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageProducts = filteredProducts.slice(startIndex, endIndex);

    tableBody.innerHTML = pageProducts.map(product => `
        <tr>
            <td>${product.id}</td>
            <td>
                <div class="product-images">
                    ${product.images.map(img => `
                        <img src="${img}" alt="${product.title}" referrerpolicy="no-referrer"
                             onerror="this.src='https://via.placeholder.com/60?text=No+Image'" />
                    `).join('')}
                </div>
            </td>
            <td><strong>${product.title}</strong></td>
            <td class="price">$${product.price}</td>
            <td>
                <span class="category-badge">${product.category.name}</span>
            </td>
            <td>
                <div class="description" title="${product.description}">
                    ${product.description}
                </div>
            </td>
        </tr>
    `).join('');

    updatePagination();
}

// Update pagination info and buttons
function updatePagination() {
    const totalPages = Math.ceil(filteredProducts.length / pageSize);
    
    paginationInfo.textContent = `Trang ${currentPage} / ${totalPages} (${filteredProducts.length} sản phẩm)`;
    
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage >= totalPages;
}

// Search functionality
function searchProducts(query) {
    const searchTerm = query.toLowerCase().trim();
    
    if (searchTerm === '') {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(product => 
            product.title.toLowerCase().includes(searchTerm)
        );
    }
    
    currentPage = 1;
    
    // Reapply current sort if any
    if (currentSort) {
        applySorting(currentSort);
    } else {
        renderTable();
    }
}

// Sorting functionality
function applySorting(sortType) {
    currentSort = sortType;
    
    switch(sortType) {
        case 'priceAsc':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'priceDesc':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'nameAsc':
            filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'nameDesc':
            filteredProducts.sort((a, b) => b.title.localeCompare(a.title));
            break;
    }
    
    currentPage = 1;
    renderTable();
}

// Change page size
function changePageSize(newSize) {
    pageSize = parseInt(newSize);
    currentPage = 1;
    renderTable();
}

// Navigate to previous page
function goToPrevPage() {
    if (currentPage > 1) {
        currentPage--;
        renderTable();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Navigate to next page
function goToNextPage() {
    const totalPages = Math.ceil(filteredProducts.length / pageSize);
    if (currentPage < totalPages) {
        currentPage++;
        renderTable();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Event Listeners
searchInput.addEventListener('input', (e) => {
    searchProducts(e.target.value);
});

pageSizeSelect.addEventListener('change', (e) => {
    changePageSize(e.target.value);
});

prevBtn.addEventListener('click', goToPrevPage);
nextBtn.addEventListener('click', goToNextPage);

sortPriceAsc.addEventListener('click', () => applySorting('priceAsc'));
sortPriceDesc.addEventListener('click', () => applySorting('priceDesc'));
sortNameAsc.addEventListener('click', () => applySorting('nameAsc'));
sortNameDesc.addEventListener('click', () => applySorting('nameDesc'));

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    getAllProducts();
});