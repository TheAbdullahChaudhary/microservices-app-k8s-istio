const root = document.getElementById('root');
const navUser = document.getElementById('nav-user');
const navLogout = document.getElementById('nav-logout');
const navLogin = document.getElementById('nav-login');
const navRegister = document.getElementById('nav-register');
const navHome = document.getElementById('nav-home');
const navCatalog = document.getElementById('nav-catalog');
const navCart = document.getElementById('nav-cart');
const navOrders = document.getElementById('nav-orders');
const logoLink = document.getElementById('logo-link');
let cart = [];
let token = localStorage.getItem('jwt') || '';
let username = localStorage.getItem('username') || '';

const DEMO_PRODUCTS = [
  {
    id: 1,
    name: 'Wireless Headphones',
    description: 'High-quality wireless headphones with noise cancellation.',
    price: 99.99,
    image: 'https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 2,
    name: 'Smart Watch',
    description: 'Track your fitness and notifications with this stylish smart watch.',
    price: 149.99,
    image: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 3,
    name: 'DSLR Camera',
    description: 'Capture stunning photos with this professional DSLR camera.',
    price: 599.99,
    image: 'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 4,
    name: 'Sneakers',
    description: 'Comfortable and stylish sneakers for everyday wear.',
    price: 79.99,
    image: 'https://images.unsplash.com/photo-1517263904808-5dc0d6a3b4e6?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 5,
    name: 'Backpack',
    description: 'Durable backpack perfect for travel and daily use.',
    price: 49.99,
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80'
  },
  {
    id: 6,
    name: 'Coffee Maker',
    description: 'Brew the perfect cup every time with this modern coffee maker.',
    price: 39.99,
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80'
  }
];

function setToken(t, user) {
  token = t;
  username = user;
  localStorage.setItem('jwt', t);
  localStorage.setItem('username', user);
  updateNav();
}

function clearToken() {
  token = '';
  username = '';
  localStorage.removeItem('jwt');
  localStorage.removeItem('username');
  updateNav();
}

function updateNav(active) {
  navUser.textContent = username ? `Logged in as ${username}` : '';
  navLogout.classList.toggle('hidden', !username);
  navLogin.classList.toggle('hidden', !!username);
  navRegister.classList.toggle('hidden', !!username);
  [navHome, navCatalog, navCart, navOrders].forEach(link => link.classList.remove('active'));
  if (active) active.classList.add('active');
}

function show(view, navLink) {
  root.innerHTML = '';
  if (navLink) updateNav(navLink);
  view();
  setupNav(); // Re-attach nav handlers after rendering
}

function showLoading() {
  root.innerHTML = '<div style="text-align:center;padding:2em;"><div class="loader"></div></div>';
}

function homeView() {
  root.innerHTML = `
    <section id="home-hero">
      <h1>Welcome to <span style="color:#ffb300;">ShopEase</span></h1>
      <p>Your one-stop shop for the best products, fast delivery, and unbeatable prices.<br>Experience shopping like never before!</p>
      <button class="btn" id="hero-catalog-btn">Shop Now</button>
    </section>
    <h2 style="margin-top:2em;">Featured Products</h2>
    <div id="products"></div>
  `;
  const productsDiv = document.getElementById('products');
  DEMO_PRODUCTS.slice(0, 3).forEach(product => {
    const div = document.createElement('div');
    div.className = 'product';
    div.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <div class="name"><a href="#product-${product.id}" class="product-link">${product.name}</a></div>
      <div class="desc">${product.description}</div>
      <div class="price">$${product.price.toFixed(2)}</div>
      <button>Add to Cart</button>
    `;
    div.querySelector('button').onclick = () => {
      cart.push(product);
      div.querySelector('button').textContent = 'Added!';
      div.querySelector('button').disabled = true;
      setTimeout(() => {
        div.querySelector('button').textContent = 'Add to Cart';
        div.querySelector('button').disabled = false;
      }, 1000);
    };
    div.querySelector('.product-link').onclick = (e) => {
      e.preventDefault();
      window.location.hash = `#product-${product.id}`;
    };
    productsDiv.appendChild(div);
  });
  document.getElementById('hero-catalog-btn').onclick = () => show(catalogView, navCatalog);
}

function loginView() {
  root.innerHTML = `
    <form id="login-form">
      <h2>Login to ShopEase</h2>
      <input name="username" placeholder="Username" required autocomplete="username"><br>
      <div style="position:relative;">
        <input name="password" type="password" placeholder="Password" required autocomplete="current-password" id="login-password">
        <span id="toggle-login-pw" style="position:absolute;right:10px;top:10px;cursor:pointer;color:#f85606;font-size:1.1em;">👁️</span>
      </div>
      <button type="submit">Login</button>
      <div id="login-error" class="error"></div>
    </form>
  `;
  document.getElementById('toggle-login-pw').onclick = () => {
    const pw = document.getElementById('login-password');
    pw.type = pw.type === 'password' ? 'text' : 'password';
  };
  document.getElementById('login-form').onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    showLoading();
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: form.username.value, password: form.password.value })
      });
      if (res.ok) {
        const data = await res.json();
        // The backend returns a User object, not a JWT. Store a dummy token for session.
        setToken('dummy-token', data.username);
        show(homeView, navHome);
      } else {
        show(loginView, navLogin);
        document.getElementById('login-error').textContent = 'Login failed. Please check your credentials.';
      }
    } catch (err) {
      show(loginView, navLogin);
      document.getElementById('login-error').textContent = 'Network error.';
    }
  };
}

function registerView() {
  root.innerHTML = `
    <form id="register-form">
      <h2>Create your ShopEase Account</h2>
      <input name="username" placeholder="Username" required autocomplete="username"><br>
      <div style="position:relative;">
        <input name="password" type="password" placeholder="Password" required autocomplete="new-password" id="register-password">
        <span id="toggle-register-pw" style="position:absolute;right:10px;top:10px;cursor:pointer;color:#f85606;font-size:1.1em;">👁️</span>
      </div>
      <button type="submit">Register</button>
      <div id="register-error" class="error"></div>
    </form>
  `;
  document.getElementById('toggle-register-pw').onclick = () => {
    const pw = document.getElementById('register-password');
    pw.type = pw.type === 'password' ? 'text' : 'password';
  };
  document.getElementById('register-form').onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    showLoading();
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: form.username.value, password: form.password.value })
      });
      if (res.ok) {
        show(loginView, navLogin);
        setTimeout(() => {
          document.getElementById('login-error').textContent = 'Registration successful! Please login.';
          document.getElementById('login-error').className = 'success';
        }, 100);
      } else {
        show(registerView, navRegister);
        document.getElementById('register-error').textContent = 'Registration failed. Try a different username.';
      }
    } catch (err) {
      show(registerView, navRegister);
      document.getElementById('register-error').textContent = 'Network error.';
    }
  };
}

async function fetchProducts() {
  try {
    const res = await fetch('/api/catalog/products');
    if (!res.ok) throw new Error('API error');
    const products = await res.json();
    if (!Array.isArray(products) || products.length === 0) throw new Error('No products');
    return products.map((p, i) => ({
      ...p,
      image: DEMO_PRODUCTS[i % DEMO_PRODUCTS.length].image // fallback to demo images
    }));
  } catch {
    return DEMO_PRODUCTS;
  }
}

async function catalogView() {
  showLoading();
  const products = await fetchProducts();
  root.innerHTML = '<h2>Product Catalog</h2><div id="products"></div>';
  const productsDiv = document.getElementById('products');
  products.forEach(product => {
    const div = document.createElement('div');
    div.className = 'product';
    div.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <div class="name"><a href="#product-${product.id}" class="product-link">${product.name}</a></div>
      <div class="desc">${product.description}</div>
      <div class="price">$${product.price.toFixed(2)}</div>
      <button>Add to Cart</button>
    `;
    div.querySelector('button').onclick = () => {
      cart.push(product);
      div.querySelector('button').textContent = 'Added!';
      div.querySelector('button').disabled = true;
      setTimeout(() => {
        div.querySelector('button').textContent = 'Add to Cart';
        div.querySelector('button').disabled = false;
      }, 1000);
    };
    div.querySelector('.product-link').onclick = (e) => {
      e.preventDefault();
      window.location.hash = `#product-${product.id}`;
    };
    productsDiv.appendChild(div);
  });
}

function productDetailView(productId) {
  showLoading();
  fetchProducts().then(products => {
    let product = products.find(p => String(p.id) === String(productId));
    if (!product) product = DEMO_PRODUCTS.find(p => String(p.id) === String(productId));
    if (!product) {
      root.innerHTML = '<div class="error">Product not found.</div>';
      return;
    }
    root.innerHTML = `
      <div class="product" style="max-width:500px;margin:2em auto;">
        <img src="${product.image}" alt="${product.name}" style="width:100%;max-width:350px;display:block;margin:0 auto 1em auto;">
        <div class="name" style="font-size:1.5em;">${product.name}</div>
        <div class="desc" style="margin-bottom:1em;">${product.description}</div>
        <div class="price" style="font-size:1.2em;">$${product.price.toFixed(2)}</div>
        <button id="add-to-cart-detail">Add to Cart</button>
        <button id="back-to-catalog" style="margin-left:1em;background:#ffb300;color:#222;">Back to Catalog</button>
      </div>
    `;
    document.getElementById('add-to-cart-detail').onclick = () => {
      cart.push(product);
      document.getElementById('add-to-cart-detail').textContent = 'Added!';
      document.getElementById('add-to-cart-detail').disabled = true;
      setTimeout(() => {
        document.getElementById('add-to-cart-detail').textContent = 'Add to Cart';
        document.getElementById('add-to-cart-detail').disabled = false;
      }, 1000);
    };
    document.getElementById('back-to-catalog').onclick = () => {
      window.location.hash = '#catalog';
    };
  });
}

function cartView() {
  root.innerHTML = '<h2>Your Cart</h2><div id="cart-items"></div>';
  const cartItems = document.getElementById('cart-items');
  if (cart.length === 0) {
    cartItems.innerHTML = '<p>Your cart is empty.</p>';
    return;
  }
  cart.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <span class="name">${item.name}</span>
      <span class="price">$${item.price.toFixed(2)}</span>
      <button class="btn-remove">Remove</button>
    `;
    div.querySelector('.btn-remove').onclick = () => {
      cart.splice(idx, 1);
      show(cartView, navCart);
    };
    cartItems.appendChild(div);
  });
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  cartItems.innerHTML += `<div style="text-align:right;font-weight:600;margin-top:1em;">Total: $${total.toFixed(2)}</div>`;
  const orderBtn = document.createElement('button');
  orderBtn.textContent = 'Place Order';
  orderBtn.onclick = async () => {
    if (!token) {
      alert('Please login to place an order.');
      return;
    }
    showLoading();
    try {
      const res = await fetch('/api/orders/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ items: cart })
      });
      if (res.ok) {
        cart = [];
        show(ordersView, navOrders);
      } else {
        show(cartView, navCart);
        cartItems.innerHTML += '<div class="error">Order failed.</div>';
      }
    } catch {
      show(cartView, navCart);
      cartItems.innerHTML += '<div class="error">Network error.</div>';
    }
  };
  cartItems.appendChild(orderBtn);
}

async function ordersView() {
  root.innerHTML = '<h2>Your Orders</h2><div id="orders-list"></div>';
  if (!token) {
    root.innerHTML += '<p>Please login to view your orders.</p>';
    return;
  }
  showLoading();
  try {
    const res = await fetch('/api/orders/orders', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const orders = await res.json();
    root.innerHTML = '<h2>Your Orders</h2><div id="orders-list"></div>';
    const ordersList = document.getElementById('orders-list');
    if (!orders.length) {
      ordersList.textContent = 'No orders found.';
      return;
    }
    orders.forEach(order => {
      const div = document.createElement('div');
      div.className = 'order';
      div.innerHTML = `<strong>Order #${order.id}</strong><br>Items: ${order.items.map(i => i.name).join(', ')}<br>Status: ${order.status}`;
      ordersList.appendChild(div);
    });
  } catch {
    root.innerHTML += '<div class="error">Failed to load orders.</div>';
  }
}

let lastOffersStatus = 'UP';

function renderServiceStatus(status) {
  let html = '<h3>Service Status</h3><ul>';
  for (const [svc, stat] of Object.entries(status)) {
    html += `<li>${svc}: <span style="color:${stat === 'UP' ? 'green' : 'red'}">${stat}</span></li>`;
  }
  html += '</ul>';
  return html;
}

function updateServiceStatus() {
  fetch('/api/status')
    .then(res => res.json())
    .then(status => {
      // Remove top status if present
      const topStatus = document.getElementById('service-status');
      if (topStatus && topStatus.parentElement && topStatus.parentElement.id !== 'footer-status') {
        topStatus.remove();
      }
      // Render status at the bottom
      let footerStatus = document.getElementById('footer-status');
      if (!footerStatus) {
        footerStatus = document.createElement('div');
        footerStatus.id = 'footer-status';
        footerStatus.style = 'margin-top:40px;padding:20px 0;text-align:center;background:#f8f8f8;border-top:1px solid #eee;';
        document.body.appendChild(footerStatus);
      }
      footerStatus.innerHTML = renderServiceStatus(status);
      // Update offers section visibility based on offers status
      lastOffersStatus = status.offers;
      updateOffers();
    });
}

function updateOffers() {
  let el = document.getElementById('offers-section');
  if (!el) {
    el = document.createElement('div');
    el.id = 'offers-section';
    const root = document.getElementById('root') || document.body;
    root.appendChild(el);
  }
  if (lastOffersStatus !== 'UP') {
    el.innerHTML = '<h3>Offers</h3><p style="color:red">Offers service is DOWN. No offers available.</p>';
    return;
  }
  fetch('/api/offers')
    .then(res => res.json())
    .then(offers => {
      let html = '<h3>Offers</h3>';
      if (Array.isArray(offers) && offers.length > 0) {
        html += '<div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:center;">';
        for (const offer of offers) {
          html += `
            <div style="border:1px solid #eee;border-radius:8px;box-shadow:0 2px 8px #0001;width:220px;padding:12px;background:#fff;display:flex;flex-direction:column;align-items:center;">
              <img src="${offer.image_url}" alt="${offer.name}" style="width:180px;height:120px;object-fit:cover;border-radius:6px 6px 0 0;">
              <div style="padding:8px 0 0 0;width:100%;text-align:center;">
                <strong style="font-size:1.1em;">${offer.name}</strong><br>
                <span style="color:#2a9d8f;font-weight:bold;">$${offer.price}</span><br>
                <span style="font-size:0.95em;color:#555;">${offer.description || ''}</span>
              </div>
            </div>
          `;
        }
        html += '</div>';
      } else {
        html += '<p>No offers available.</p>';
      }
      el.innerHTML = html;
    })
    .catch(() => {
      el.innerHTML = '<h3>Offers</h3><p style="color:red">Offers service is DOWN. No offers available.</p>';
    });
}

// Navigation
function setupNav() {
  // Use event delegation for nav menu
  const nav = document.querySelector('nav');
  if (nav) {
    nav.onclick = (e) => {
      if (e.target && e.target.tagName === 'A') {
        const id = e.target.id;
        if (id === 'nav-home') window.location.hash = '#home';
        else if (id === 'nav-catalog') window.location.hash = '#catalog';
        else if (id === 'nav-cart') window.location.hash = '#cart';
        else if (id === 'nav-orders') window.location.hash = '#orders';
        else if (id === 'nav-login') window.location.hash = '#login';
        else if (id === 'nav-register') window.location.hash = '#register';
        else if (id === 'nav-logout') {
          clearToken();
          window.location.hash = '#home';
        }
        e.preventDefault();
      }
    };
  }
  if (logoLink) logoLink.onclick = (e) => { e.preventDefault(); window.location.hash = '#home'; };
}

function handleHashChange() {
  const hash = window.location.hash;
  if (hash.startsWith('#product-')) {
    const productId = hash.replace('#product-', '');
    updateNav();
    productDetailView(productId);
    setupNav();
  } else if (hash === '#catalog') {
    show(catalogView, navCatalog);
  } else if (hash === '#cart') {
    show(cartView, navCart);
  } else if (hash === '#orders') {
    show(ordersView, navOrders);
  } else if (hash === '#login') {
    show(loginView, navLogin);
  } else if (hash === '#register') {
    show(registerView, navRegister);
  } else {
    show(homeView, navHome);
  }
}

// Loader CSS
const style = document.createElement('style');
style.innerHTML = `.loader {border: 6px solid #f3f3f3;border-top: 6px solid #f85606;border-radius: 50%;width: 40px;height: 40px;animation: spin 1s linear infinite;margin: 2em auto;}@keyframes spin {0% { transform: rotate(0deg);}100% { transform: rotate(360deg);}}`;
document.head.appendChild(style);

setupNav();
window.addEventListener('hashchange', handleHashChange);
updateNav(navHome);
handleHashChange();

window.addEventListener('DOMContentLoaded', () => {
  // Remove any top status on load
  const topStatus = document.getElementById('service-status');
  if (topStatus && topStatus.parentElement && topStatus.parentElement.id !== 'footer-status') {
    topStatus.remove();
  }
  updateServiceStatus();
  setInterval(updateServiceStatus, 10000);
}); 