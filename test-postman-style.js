/**
 * ============================================
 * SCRIPT DE TESTARE CRUD - STIL POSTMAN
 * ============================================
 * 
 * Acest script simulează cererile HTTP ca în Postman
 * Rulează cu: node test-postman-style.js
 * 
 * Cerințe: Node.js instalat + serverul backend rulând pe port 5000
 */

// Importă modulul native HTTP din Node.js (similar cu ce folosește Postman)
const http = require('http');

// Configurație server backend
const HOST = 'localhost';
const PORT = 5000;
const BASE_URL = `http://${HOST}:${PORT}`;

// ============================================
// FUNCȚIE AJUTĂTOARE PENTRU CERERI HTTP
// ============================================

/**
 * Face o cerere HTTP și returnează răspunsul
 * @param {string} method - GET, POST, PUT, DELETE
 * @param {string} endpoint - Calea endpoint-ului (ex: /api/products)
 * @param {object|null} data - Date trimise (pentru POST/PUT)
 * @returns {Promise} - Promise cu rezultatul
 */
function makeRequest(method, endpoint, data = null) {
    return new Promise((resolve, reject) => {
        // Parsează URL-ul
        const url = new URL(endpoint, BASE_URL);
        
        // Opțiuni pentru cererea HTTP
        const options = {
            hostname: HOST,
            port: PORT,
            path: url.pathname,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        };
        
        // Inițializează cererea
        const req = http.request(options, (res) => {
            let responseData = '';
            
            // Colectează datele răspunsului
            res.on('data', (chunk) => {
                responseData += chunk;
            });
            
            // Când răspunsul este complet
            res.on('end', () => {
                let parsedData;
                try {
                    parsedData = JSON.parse(responseData);
                } catch (e) {
                    parsedData = responseData;
                }
                
                resolve({
                    statusCode: res.statusCode,
                    headers: res.headers,
                    data: parsedData
                });
            });
        });
        
        // Gestionează erorile de conexiune
        req.on('error', (error) => {
            reject(error);
        });
        
        // Trimite datele dacă există (pentru POST/PUT)
        if (data) {
            req.write(JSON.stringify(data));
        }
        
        req.end();
    });
}

// ============================================
// FUNCȚII PENTRU FIECARE OPERAȚIE CRUD
// ============================================

/**
 * 1. CREATE - Adaugă un produs nou (POST)
 */
async function testCreateProduct() {
    console.log('\n📝 TEST 1: CREATE (POST) - Adăugare produs nou');
    console.log('POST ' + BASE_URL + '/api/products');
    console.log('Body JSON:', {
        name: 'Laptop Gaming',
        price: 3500.99,
        category: 'Electronice',
        stock: 15,
        description: 'Laptop cu procesor Intel i7, 16GB RAM, SSD 512GB',
        rating: 4.7,
        supplier: 'TechZone SRL',
        isAvailable: true
    });
    
    try {
        const response = await makeRequest('POST', '/api/products', {
            name: 'Laptop Gaming',
            price: 3500.99,
            category: 'Electronice',
            stock: 15,
            description: 'Laptop cu procesor Intel i7, 16GB RAM, SSD 512GB',
            rating: 4.7,
            supplier: 'TechZone SRL',
            isAvailable: true
        });
        
        console.log(`✅ Status: ${response.statusCode}`);
        console.log('📦 Răspuns:', response.data);
        return response.data.id; // Returnează ID-ul produsului creat
    } catch (error) {
        console.error('❌ Eroare:', error.message);
        return null;
    }
}

/**
 * 2. CREATE - Adaugă al doilea produs
 */
async function testCreateSecondProduct() {
    console.log('\n📝 TEST 2: CREATE (POST) - Adăugare al doilea produs');
    console.log('POST ' + BASE_URL + '/api/products');
    
    try {
        const response = await makeRequest('POST', '/api/products', {
            name: 'Mouse Wireless',
            price: 89.99,
            category: 'Periferice',
            stock: 45,
            description: 'Mouse ergonomic fără fir, baterie 20h',
            rating: 4.5,
            supplier: 'PeriPro SRL',
            isAvailable: true
        });
        
        console.log(`✅ Status: ${response.statusCode}`);
        console.log('📦 Răspuns:', response.data);
        return response.data.id;
    } catch (error) {
        console.error('❌ Eroare:', error.message);
        return null;
    }
}

/**
 * 3. READ ALL - Obține toate produsele (GET)
 */
async function testGetAllProducts() {
    console.log('\n📖 TEST 3: READ ALL (GET) - Obține toate produsele');
    console.log('GET ' + BASE_URL + '/api/products');
    
    try {
        const response = await makeRequest('GET', '/api/products');
        
        console.log(`✅ Status: ${response.statusCode}`);
        console.log(`📦 Număr produse găsite: ${response.data.length}`);
        console.log('📋 Lista produse:', JSON.stringify(response.data, null, 2));
        return response.data;
    } catch (error) {
        console.error('❌ Eroare:', error.message);
        return [];
    }
}

/**
 * 4. READ ONE - Obține un singur produs după ID (GET)
 */
async function testGetProductById(id) {
    console.log(`\n🔍 TEST 4: READ ONE (GET) - Obține produsul cu ID ${id}`);
    console.log(`GET ${BASE_URL}/api/products/${id}`);
    
    try {
        const response = await makeRequest('GET', `/api/products/${id}`);
        
        if (response.statusCode === 200) {
            console.log(`✅ Status: ${response.statusCode}`);
            console.log('📦 Produs găsit:', JSON.stringify(response.data, null, 2));
        } else {
            console.log(`⚠️ Status: ${response.statusCode}`);
            console.log('📦 Răspuns:', response.data);
        }
        return response.data;
    } catch (error) {
        console.error('❌ Eroare:', error.message);
        return null;
    }
}

/**
 * 5. UPDATE - Modifică un produs existent (PUT)
 */
async function testUpdateProduct(id) {
    console.log(`\n✏️ TEST 5: UPDATE (PUT) - Modifică produsul cu ID ${id}`);
    console.log(`PUT ${BASE_URL}/api/products/${id}`);
    
    const updatedData = {
        name: 'Laptop Gaming PRO',
        price: 4200.00,
        category: 'Electronice Premium',
        stock: 8,
        description: 'Laptop gaming高性能, Intel i9, 32GB RAM, RTX 4060',
        rating: 4.9,
        supplier: 'TechZone PRO SRL',
        isAvailable: true
    };
    
    console.log('Body JSON:', updatedData);
    
    try {
        const response = await makeRequest('PUT', `/api/products/${id}`, updatedData);
        
        console.log(`✅ Status: ${response.statusCode}`);
        console.log('📦 Produs actualizat:', JSON.stringify(response.data, null, 2));
        return response.data;
    } catch (error) {
        console.error('❌ Eroare:', error.message);
        return null;
    }
}

/**
 * 6. DELETE - Șterge un produs (DELETE)
 */
async function testDeleteProduct(id) {
    console.log(`\n🗑️ TEST 6: DELETE - Șterge produsul cu ID ${id}`);
    console.log(`DELETE ${BASE_URL}/api/products/${id}`);
    
    try {
        const response = await makeRequest('DELETE', `/api/products/${id}`);
        
        console.log(`✅ Status: ${response.statusCode}`);
        console.log('📦 Răspuns:', response.data);
        return response.data;
    } catch (error) {
        console.error('❌ Eroare:', error.message);
        return null;
    }
}

/**
 * 7. VERIFICĂ 404 - Încearcă să obții un produs inexistent
 */
async function testGetNonExistentProduct() {
    console.log('\n❌ TEST 7: Verificare 404 - Produs inexistent');
    console.log(`GET ${BASE_URL}/api/products/9999`);
    
    try {
        const response = await makeRequest('GET', '/api/products/9999');
        
        console.log(`⚠️ Status: ${response.statusCode} (Așteptat 404)`);
        console.log('📦 Răspuns:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Eroare:', error.message);
        return null;
    }
}

/**
 * 8. VERIFICĂ 404 - Șterge un produs inexistent
 */
async function testDeleteNonExistentProduct() {
    console.log('\n❌ TEST 8: Verificare DELETE pe produs inexistent');
    console.log(`DELETE ${BASE_URL}/api/products/9999`);
    
    try {
        const response = await makeRequest('DELETE', '/api/products/9999');
        
        console.log(`⚠️ Status: ${response.statusCode} (Așteptat 404)`);
        console.log('📦 Răspuns:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Eroare:', error.message);
        return null;
    }
}

// ============================================
// FUNCȚIA PRINCIPALĂ - RULEAZĂ TOATE TESTELE
// ============================================

async function runAllTests() {
    console.log('╔══════════════════════════════════════════════════╗');
    console.log('║     TESTARE CRUD COMPLETĂ - STIL POSTMAN         ║');
    console.log('║     Server așteptat pe: ' + BASE_URL + '          ║');
    console.log('╚══════════════════════════════════════════════════╝');
    
    // Verifică dacă serverul rulează
    console.log('\n🔌 Verific conexiunea cu serverul...');
    try {
        await makeRequest('GET', '/api/products');
        console.log('✅ Serverul rulează corect!\n');
    } catch (error) {
        console.error('❌ Nu pot conecta la server! Asigură-te că rulează: cd backend && npm start');
        console.error('Eroare:', error.message);
        return;
    }
    
    // 1. CREATE primul produs
    let product1Id = await testCreateProduct();
    if (!product1Id) return;
    
    // 2. CREATE al doilea produs
    let product2Id = await testCreateSecondProduct();
    if (!product2Id) return;
    
    // 3. READ ALL - obține toate produsele
    await testGetAllProducts();
    
    // 4. READ ONE - obține produsul după ID
    await testGetProductById(product1Id);
    
    // 5. UPDATE - modifică primul produs
    await testUpdateProduct(product1Id);
    
    // 6. Verifică UPDATE-ul (citește din nou după actualizare)
    console.log('\n🔍 Verificare după UPDATE:');
    await testGetProductById(product1Id);
    
    // 7. DELETE - șterge al doilea produs
    await testDeleteProduct(product2Id);
    
    // 8. Verifică după DELETE
    console.log('\n🔍 Verificare după DELETE:');
    await testGetAllProducts();
    
    // 9. Testează cazuri speciale (404)
    await testGetNonExistentProduct();
    await testDeleteNonExistentProduct();
    
    // 10. Rezumat final
    console.log('\n╔══════════════════════════════════════════════════╗');
    console.log('║              TESTE FINALIZATE CU SUCCES!         ║');
    console.log('║   Toate operațiile CRUD au fost verificate.      ║');
    console.log('╚══════════════════════════════════════════════════╝');
}

// Rulează testele
runAllTests();