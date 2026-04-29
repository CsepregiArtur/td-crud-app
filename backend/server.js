// Importă modulele necesare pentru server
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

// Inițializează aplicația Express
const app = express();
const PORT = 5000;

// Calea către fișierul JSON care stochează datele (persistență)
const dataFilePath = path.join(__dirname, 'data', 'products.json');

// Middleware-uri necesare
app.use(cors());           // Permite cereri de la frontend (origin diferit)
app.use(bodyParser.json()); // Parsează body-ul request-urilor ca JSON

// === Funcție helper: citește produsele din fișierul JSON ===
// Scop: obține array-ul curent de produse
function readProducts() {
  try {
    const data = fs.readFileSync(dataFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // Dacă fișierul nu există sau e gol, returnează array gol
    return [];
  }
}

// === Funcție helper: scrie array-ul de produse în fișierul JSON ===
// Scop: salvează datele pentru persistență
function writeProducts(products) {
  fs.writeFileSync(dataFilePath, JSON.stringify(products, null, 2), 'utf8');
}

// ========== API REST - CRUD OPERAȚII ==========

// 1. CREATE - Adaugă un produs nou (POST)
// Endpoint: POST /api/products
// Testat cu Postman: trimite JSON cu toate câmpurile exceptând id și createdAt
app.post('/api/products', (req, res) => {
  const products = readProducts();
  
  // Generează un id nou (unic)
  const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
  
  // Creează noul produs folosind datele din body
  const newProduct = {
    id: newId,
    ...req.body,           // name, price, category, stock, description, rating, supplier, isAvailable
    createdAt: new Date().toISOString() // Setează automat data curentă
  };
  
  products.push(newProduct);
  writeProducts(products);
  
  res.status(201).json(newProduct); // Returnează produsul creat
});

// 2. READ ALL - Obține toate produsele (GET)
// Endpoint: GET /api/products
app.get('/api/products', (req, res) => {
  const products = readProducts();
  res.json(products);
});

// 3. READ ONE - Obține un singur produs după id (GET)
// Endpoint: GET /api/products/:id
app.get('/api/products/:id', (req, res) => {
  const products = readProducts();
  const id = parseInt(req.params.id);
  const product = products.find(p => p.id === id);
  
  if (!product) {
    return res.status(404).json({ error: 'Produsul nu a fost găsit' });
  }
  res.json(product);
});

// 4. UPDATE - Modifică un produs existent (PUT)
// Endpoint: PUT /api/products/:id
app.put('/api/products/:id', (req, res) => {
  let products = readProducts();
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Produsul nu a fost găsit' });
  }
  
  // Păstrează id-ul și createdAt-ul original, actualizează restul
  const updatedProduct = {
    ...products[index],
    ...req.body,
    id: id,               // asigură că id-ul nu se schimbă
    createdAt: products[index].createdAt // păstrează data originală
  };
  
  products[index] = updatedProduct;
  writeProducts(products);
  
  res.json(updatedProduct);
});

// 5. DELETE - Șterge un produs (DELETE)
// Endpoint: DELETE /api/products/:id
app.delete('/api/products/:id', (req, res) => {
  let products = readProducts();
  const id = parseInt(req.params.id);
  const newProducts = products.filter(p => p.id !== id);
  
  if (products.length === newProducts.length) {
    return res.status(404).json({ error: 'Produsul nu a fost găsit' });
  }
  
  writeProducts(newProducts);
  res.json({ message: 'Produs șters cu succes', deletedId: id });
});

// Pornește serverul
app.listen(PORT, () => {
  console.log(`✅ Server rulând pe http://localhost:${PORT}`);
  console.log(`📦 Datele sunt salvate în: ${dataFilePath}`);
});