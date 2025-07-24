const express = require('express');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Backend service URLs (for local dev with port-forward)
const AUTH_URL = 'http://localhost:5001';
const CATALOG_URL = 'http://localhost:5002';
const ORDERS_URL = 'http://localhost:5003';

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve static HTML from public/
app.use(express.static(path.join(__dirname, 'public')));

// Proxy API requests
app.use('/api/auth', async (req, res) => {
  const url = AUTH_URL + req.url;
  const options = {
    method: req.method,
    headers: { ...req.headers, host: undefined },
    body: ['POST', 'PUT', 'PATCH'].includes(req.method) ? JSON.stringify(req.body) : undefined,
  };
  try {
    const response = await fetch(url, options);
    const data = await response.text();
    res.status(response.status).send(data);
  } catch (err) {
    res.status(500).json({ error: 'Auth service unavailable', details: err.message });
  }
});

app.use('/api/catalog', async (req, res) => {
  const url = CATALOG_URL + req.url;
  const options = {
    method: req.method,
    headers: { ...req.headers, host: undefined },
    body: ['POST', 'PUT', 'PATCH'].includes(req.method) ? JSON.stringify(req.body) : undefined,
  };
  try {
    const response = await fetch(url, options);
    const data = await response.text();
    res.status(response.status).send(data);
  } catch (err) {
    res.status(500).json({ error: 'Catalog service unavailable', details: err.message });
  }
});

app.use('/api/orders', async (req, res) => {
  const url = ORDERS_URL + req.url;
  const options = {
    method: req.method,
    headers: { ...req.headers, host: undefined },
    body: ['POST', 'PUT', 'PATCH'].includes(req.method) ? JSON.stringify(req.body) : undefined,
  };
  try {
    const response = await fetch(url, options);
    const data = await response.text();
    res.status(response.status).send(data);
  } catch (err) {
    res.status(500).json({ error: 'Orders service unavailable', details: err.message });
  }
});

// Fallback to index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Frontend app listening at http://localhost:${PORT}`);
}); 