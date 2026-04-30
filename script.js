const API_URL = "https://dummyjson.com/products";
const CART_KEY = "cartItems";

const productContainer = document.getElementById("productContainer");
const searchInput = document.getElementById("searchInput");
const cartButton = document.getElementById("cartButton");
const loader = document.getElementById("loader");
const errorMsg = document.getElementById("error");

let allProducts = [];

function getCart() {
  const cartJson = localStorage.getItem(CART_KEY);
  return cartJson ? JSON.parse(cartJson) : [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  if (cartButton) {
    cartButton.textContent = `Cart (${count})`;
  }
}

function addToCart(productId) {
  const product = allProducts.find(item => item.id === productId);
  if (!product) return;

  const cart = getCart();
  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      quantity: 1
    });
  }

  saveCart(cart);
  updateCartCount();
  alert(`${product.title} added to cart`);
}

if (cartButton) {
  cartButton.addEventListener("click", () => {
    const cart = getCart();
    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    const summary = cart
      .map(item => `${item.title} x${item.quantity} - $${item.price * item.quantity}`)
      .join("\n");

    alert(`Cart contents:\n${summary}`);
  });
}

// Fetch Products
async function fetchProducts() {
  try {
    loader.style.display = "block";
    errorMsg.textContent = "";

    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }

    const data = await response.json();
    allProducts = data.products;

    displayProducts(allProducts);
  } catch (error) {
    errorMsg.textContent = error.message;
  } finally {
    loader.style.display = "none";
  }
}

// Display Products
function displayProducts(products) {
  productContainer.innerHTML = "";

  if (products.length === 0) {
    productContainer.innerHTML = "<p>No products found</p>";
    return;
  }

  products.forEach(product => {
    const card = document.createElement("div");
    card.classList.add("card");

    card.innerHTML = `
      <img src="${product.thumbnail}" alt="${product.title}" />
      <div class="card-content">
        <h3>${product.title}</h3>
        <p class="price">$${product.price}</p>
        <p class="rating">⭐ ${product.rating}</p>
        <button onclick="viewDetails(${product.id})">View Details</button>
        <button class="add-cart" onclick="addToCart(${product.id})">Add to Cart</button>
      </div>
    `;

    productContainer.appendChild(card);
  });
}

// Search Function
searchInput.addEventListener("input", () => {
  const searchText = searchInput.value.toLowerCase();

  const filtered = allProducts.filter(product =>
    product.title.toLowerCase().includes(searchText)
  );

  displayProducts(filtered);
});

// View Details
function viewDetails(productId) {
  const product = allProducts.find(item => item.id === productId);
  if (product) {
    alert("Product: " + product.title);
  }
}

// Init
updateCartCount();
fetchProducts();