const root = document.getElementById('root');
const navUser = document.getElementById('nav-user');
let cart = [];
let token = localStorage.getItem('jwt') || '';
let username = localStorage.getItem('username') || '';

function setToken(t, user) {
  token = t;
  username = user;
  localStorage.setItem('jwt', t);
  localStorage.setItem('username', user);
  updateNav();
}

function updateNav() {
  navUser.textContent = username ? `Logged in as ${username}` : '';
}

function show(view) {
  root.innerHTML = '';
  view();
}

// Views
function loginView() {
  root.innerHTML = `
    <h2>Login</h2>
    <form id="login-form">
      <input name="username" placeholder="Username" required><br>
      <input name="password" type="password" placeholder="Password" required><br>
      <button type="submit">Login</button>
    </form>
    <div id="login-error" style="color:red;"></div>
  `;
  document.getElementById('login-form').onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: form.username.value, password: form.password.value })
    });
    if (res.ok) {
      const data = await res.json();
      setToken(data.access_token, form.username.value);
      show(catalogView);
    } else {
      document.getElementById('login-error').textContent = 'Login failed.';
    }
  };
}

function registerView() {
  root.innerHTML = `
    <h2>Register</h2>
    <form id="register-form">
      <input name="username" placeholder="Username" required><br>
      <input name="password" type="password" placeholder="Password" required><br>
      <button type="submit">Register</button>
    </form>
    <div id="register-error" style="color:red;"></div>
  `;
  document.getElementById('register-form').onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: form.username.value, password: form.password.value })
    });
    if (res.ok) {
      show(loginView);
    } else {
      document.getElementById('register-error').textContent = 'Registration failed.';
    }
  };
}

function catalogView() {
  root.innerHTML = '<h2>Product Catalog</h2><div id="products"></div>';
  fetch('/api/catalog/products')
    .then(res => res.json())
    .then(products => {
      const productsDiv = document.getElementById('products');
      products.forEach(product => {
        const div = document.createElement('div');
        div.className = 'product';
        div.innerHTML = `
          <strong>${product.name}</strong><br>
          ${product.description}<br>
          Price: $${product.price}<br>
          <button>Add to Cart</button>
        `;
        div.querySelector('button').onclick = () => {
          cart.push(product);
          alert('Added to cart!');
        };
        productsDiv.appendChild(div);
      });
    });
}

function cartView() {
  root.innerHTML = '<h2>Cart</h2><div id="cart-items"></div><button id="place-order">Place Order</button>';
  const cartItems = document.getElementById('cart-items');
  if (cart.length === 0) {
    cartItems.textContent = 'Cart is empty.';
    document.getElementById('place-order').style.display = 'none';
    return;
  }
  cart.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.textContent = `${item.name} - $${item.price}`;
    cartItems.appendChild(div);
  });
  document.getElementById('place-order').onclick = async () => {
    if (!token) {
      alert('Please login to place an order.');
      return;
    }
    const res = await fetch('/api/orders/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ items: cart })
    });
    if (res.ok) {
      alert('Order placed!');
      cart = [];
      show(ordersView);
    } else {
      alert('Order failed.');
    }
  };
}

function ordersView() {
  root.innerHTML = '<h2>Order History</h2><div id="orders-list"></div>';
  if (!token) {
    root.innerHTML += '<p>Please login to view your orders.</p>';
    return;
  }
  fetch('/api/orders/orders', {
    headers: { 'Authorization': `Bearer ${token}` }
  })
    .then(res => res.json())
    .then(orders => {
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
    });
}

// Navigation
function setupNav() {
  document.getElementById('nav-login').onclick = () => show(loginView);
  document.getElementById('nav-register').onclick = () => show(registerView);
  document.getElementById('nav-catalog').onclick = () => show(catalogView);
  document.getElementById('nav-cart').onclick = () => show(cartView);
  document.getElementById('nav-orders').onclick = () => show(ordersView);
}

setupNav();
updateNav();
show(catalogView); 