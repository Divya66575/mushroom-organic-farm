const CART_KEY = "mushroomFarmCart";

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = getCart().reduce((total, item) => total + item.quantity, 0);
  document.querySelectorAll("#cart-count").forEach((node) => {
    node.textContent = count;
  });
}

function addToCart(product) {
  const cart = getCart();
  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart(cart);
  alert(`${product.name} added to cart.`);
}

function formatPrice(value) {
  return `Rs. ${Number(value).toFixed(2)}`;
}

async function fetchProducts() {
  const response = await fetch("/api/products");
  if (!response.ok) {
    throw new Error("Unable to load products.");
  }
  return response.json();
}

function createProductCard(product) {
  const article = document.createElement("article");
  article.className = "product-card";
  article.innerHTML = `
    <img src="${product.image_url}" alt="${product.name}" />
    <div class="product-content">
      <span class="badge">${product.badge || product.category}</span>
      <h3>${product.name}</h3>
      <p>${product.description}</p>
      <div class="product-meta">
        <span class="price">${formatPrice(product.price)}</span>
        <span>Stock: ${product.stock}</span>
      </div>
      <button class="btn btn-primary full" type="button">Add to Cart</button>
    </div>
  `;

  article.querySelector("button").addEventListener("click", () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image_url: product.image_url
    });
  });

  return article;
}

async function renderFeaturedProducts() {
  const container = document.getElementById("featured-products");
  if (!container) {
    return;
  }

  try {
    const products = await fetchProducts();
    products.slice(0, 3).forEach((product) => {
      container.appendChild(createProductCard(product));
    });
  } catch (error) {
    container.innerHTML = `<p>${error.message}</p>`;
  }
}

updateCartCount();
renderFeaturedProducts();
