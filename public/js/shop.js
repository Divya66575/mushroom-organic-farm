async function renderShopProducts() {
  const container = document.getElementById("shop-products");
  if (!container) {
    return;
  }

  try {
    const products = await fetchProducts();
    container.innerHTML = "";
    products.forEach((product) => {
      container.appendChild(createProductCard(product));
    });
  } catch (error) {
    container.innerHTML = `<p>${error.message}</p>`;
  }
}

renderShopProducts();
