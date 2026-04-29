// Frontend CRUD complet - comunică cu backend-ul pe port 5000

const API_URL = 'http://localhost:5000/api/products';

// Referințe către elementele DOM
const productForm = document.getElementById('product-form');
const productsListDiv = document.getElementById('products-list');
const editIdInput = document.getElementById('edit-id');
const formTitle = document.getElementById('form-title');
const cancelEditBtn = document.getElementById('cancel-edit');

// === Funcție pentru a încărca și afișa toate produsele (READ) ===
async function loadProducts() {
    try {
        const response = await fetch(API_URL);
        const products = await response.json();
        displayProducts(products);
    } catch (error) {
        console.error('Eroare la încărcarea produselor:', error);
        productsListDiv.innerHTML = '<p style="color:red">Eroare la încărcarea datelor.</p>';
    }
}

// === Funcție care afișează produsele în grid ===
function displayProducts(products) {
    if (products.length === 0) {
        productsListDiv.innerHTML = '<p>📭 Nu există produse. Adaugă primul produs!</p>';
        return;
    }
    
    productsListDiv.innerHTML = products.map(product => `
        <div class="product-card" data-id="${product.id}">
            <h3>${escapeHtml(product.name)}</h3>
            <div class="product-detail"><strong>💰 Preț:</strong> ${product.price} RON</div>
            <div class="product-detail"><strong>📂 Categorie:</strong> ${escapeHtml(product.category)}</div>
            <div class="product-detail"><strong>📦 Stoc:</strong> ${product.stock}</div>
            <div class="product-detail"><strong>⭐ Rating:</strong> ${product.rating}</div>
            <div class="product-detail"><strong>🏭 Furnizor:</strong> ${escapeHtml(product.supplier)}</div>
            <div class="product-detail"><strong>📝 Descriere:</strong> ${escapeHtml(product.description.substring(0, 60))}${product.description.length > 60 ? '...' : ''}</div>
            <div class="product-detail"><strong>🟢 Disponibil:</strong> 
                <span class="badge ${product.isAvailable ? 'badge-available' : 'badge-unavailable'}">
                    ${product.isAvailable ? 'Da' : 'Nu'}
                </span>
            </div>
            <div class="product-detail"><small>🆔 ID: ${product.id} | 📅 ${new Date(product.createdAt).toLocaleDateString()}</small></div>
            <div class="card-actions">
                <button class="btn-edit" onclick="editProduct(${product.id})">✏️ Editează</button>
                <button class="btn-delete" onclick="deleteProduct(${product.id})">🗑️ Șterge</button>
            </div>
        </div>
    `).join('');
}

// Funcție de securitate pentru a preveni XSS
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// === Funcție pentru a salva un produs (CREATE sau UPDATE) ===
async function saveProduct(event) {
    event.preventDefault();
    
    // Colectează datele din formular
    const productData = {
        name: document.getElementById('name').value,
        price: parseFloat(document.getElementById('price').value),
        category: document.getElementById('category').value,
        stock: parseInt(document.getElementById('stock').value),
        description: document.getElementById('description').value,
        rating: parseFloat(document.getElementById('rating').value),
        supplier: document.getElementById('supplier').value,
        isAvailable: document.getElementById('isAvailable').value === 'true'
    };
    
    const editId = editIdInput.value;
    
    try {
        let response;
        if (editId) {
            // UPDATE (PUT) - când avem un id de editare
            response = await fetch(`${API_URL}/${editId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });
        } else {
            // CREATE (POST) - adăugare nouă
            response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });
        }
        
        if (response.ok) {
            resetForm();         // Resetează formularul
            loadProducts();      // Reîncarcă lista actualizată
        } else {
            const error = await response.json();
            alert('Eroare: ' + (error.error || 'Nu s-a putut salva produsul'));
        }
    } catch (error) {
        console.error('Eroare la salvare:', error);
        alert('Eroare de conexiune cu serverul');
    }
}

// === Funcție pentru a șterge un produs (DELETE) ===
window.deleteProduct = async function(id) {
    if (!confirm('Sigur dorești să ștergi acest produs?')) return;
    
    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            loadProducts();  // Reîmprospătează lista
            // Dacă formularul era în mod editare pentru acest produs, resetează
            if (editIdInput.value == id) {
                resetForm();
            }
        } else {
            alert('Eroare la ștergere');
        }
    } catch (error) {
        console.error('Eroare DELETE:', error);
        alert('Eroare de conexiune');
    }
};

// === Funcție pentru a edita un produs (încarcă datele în formular) ===
window.editProduct = async function(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const product = await response.json();
        
        // Completează formularul cu datele produsului
        document.getElementById('name').value = product.name;
        document.getElementById('price').value = product.price;
        document.getElementById('category').value = product.category;
        document.getElementById('stock').value = product.stock;
        document.getElementById('description').value = product.description;
        document.getElementById('rating').value = product.rating;
        document.getElementById('supplier').value = product.supplier;
        document.getElementById('isAvailable').value = product.isAvailable ? 'true' : 'false';
        editIdInput.value = product.id;
        
        formTitle.textContent = '✏️ Editează Produs';
        cancelEditBtn.style.display = 'inline-block';
        
        // Derulează la formular
        document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Eroare la încărcare produs pentru editare:', error);
        alert('Nu s-au putut încărca datele produsului');
    }
};

// === Resetează formularul (modul adăugare) ===
function resetForm() {
    productForm.reset();
    editIdInput.value = '';
    formTitle.textContent = '➕ Adaugă Produs Nou';
    cancelEditBtn.style.display = 'none';
    // Valori implicite
    document.getElementById('isAvailable').value = 'true';
}

// === Evenimente ===
productForm.addEventListener('submit', saveProduct);
cancelEditBtn.addEventListener('click', resetForm);

// === Inițializare la încărcarea paginii ===
resetForm();           // Setează starea inițială a formularului
loadProducts();       // Încarcă lista de produse de la server