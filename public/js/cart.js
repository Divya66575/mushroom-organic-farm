function changeQuantity(productId, step) {
  const cart = getCart()
    .map((item) => {
      if (item.id === productId) {
        return { ...item, quantity: item.quantity + step };
      }
      return item;
    })
    .filter((item) => item.quantity > 0);

  saveCart(cart);
  renderCart();
}

function removeFromCart(productId) {
  const cart = getCart().filter((item) => item.id !== productId);
  saveCart(cart);
  renderCart();
}

function renderCart() {
  const container = document.getElementById("cart-items");
  const summary = document.getElementById("cart-summary");
  if (!container || !summary) {
    return;
  }

  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="card empty-state">
        <h3>Your cart is empty</h3>
        <p>Add fresh mushroom products from the shop page to place an order.</p>
        <a class="btn btn-primary" href="/shop.html">Go to Shop</a>
      </div>
    `;
    summary.textContent = "No items added yet.";
    return;
  }

  container.innerHTML = "";
  let total = 0;

  cart.forEach((item) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    const row = document.createElement("article");
    row.className = "cart-row";
    row.innerHTML = `
      <img src="${item.image_url}" alt="${item.name}" />
      <div>
        <h3>${item.name}</h3>
        <p>${formatPrice(item.price)} each</p>
        <div class="qty-wrap">
          <button class="qty-btn" type="button" data-action="minus">-</button>
          <span>Quantity: ${item.quantity}</span>
          <button class="qty-btn" type="button" data-action="plus">+</button>
        </div>
      </div>
      <div>
        <p class="price">${formatPrice(itemTotal)}</p>
        <button class="remove-btn" type="button">Remove</button>
      </div>
    `;

    row.querySelector('[data-action="minus"]').addEventListener("click", () => {
      changeQuantity(item.id, -1);
    });

    row.querySelector('[data-action="plus"]').addEventListener("click", () => {
      changeQuantity(item.id, 1);
    });

    row.querySelector(".remove-btn").addEventListener("click", () => {
      removeFromCart(item.id);
    });

    container.appendChild(row);
  });

  summary.textContent = `Total items: ${cart.reduce((acc, item) => acc + item.quantity, 0)} | Order total: ${formatPrice(total)}`;
}

async function placeOrder(event) {
  event.preventDefault();

  const form = event.target;
  const message = document.getElementById("order-message");
  const cart = getCart();

  if (cart.length === 0) {
    message.textContent = "Your cart is empty.";
    return;
  }

  const formData = new FormData(form);
  const customer = Object.fromEntries(formData.entries());

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        customer,
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity
        }))
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to place order.");
    }

    localStorage.removeItem(CART_KEY);
    updateCartCount();
    renderCart();
    form.reset();
    message.textContent = `Order placed successfully. Your order ID is #${data.orderId}.`;
  } catch (error) {
    message.textContent = error.message;
  }
}

document.getElementById("order-form")?.addEventListener("submit", placeOrder);
renderCart();
