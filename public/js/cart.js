// Read the latest cart before each operation, including after back navigation.
function readCart() {
    return JSON.parse(localStorage.getItem('cart')) || [];
}

// Function to render cart items
function renderCartItems() {
    const cart = readCart();
    const cartItemsContainer = document.getElementById('cart-items');
    const totalItemsElement = document.getElementById('total-items');
    const totalPriceContainer = document.getElementById('total-price');
    cartItemsContainer.innerHTML = ''; // Clear the cart before re-rendering

    // If the cart is empty, display a message
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
        totalItemsElement.textContent = '0';
        totalPriceContainer.textContent = '0.00';
        return;
    }
    let totalItems = 0;
    let totalPrice = 0;

    cart.forEach(item => {
        const cartItemElement = document.createElement('div');
        cartItemElement.classList.add('cart-item');
        // Keep persisted values out of the HTML parser.
        const image = document.createElement('img');
        image.src = item.image;
        image.alt = item.productName;

        const details = document.createElement('div');
        details.className = 'cart-item-details';
        const name = document.createElement('h3');
        name.textContent = item.productName;
        const price = document.createElement('p');
        price.textContent = 'Price: $' + item.price;
        details.append(name, price);

        const controls = document.createElement('div');
        controls.className = 'cart-item-quantity';
        const input = document.createElement('input');
        input.type = 'number';
        input.min = '1';
        input.max = '10';
        input.value = item.quantity;
        input.dataset.productId = item.productId;
        input.className = 'quantity-input';
        input.setAttribute('aria-label', 'Quantity for ' + item.productName);
        controls.appendChild(input);

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'remove-item';
        remove.dataset.productId = item.productId;
        remove.textContent = 'Remove';
        remove.setAttribute('aria-label', 'Remove ' + item.productName);
        cartItemElement.append(image, details, controls, remove);
        cartItemsContainer.appendChild(cartItemElement);
        totalItems += item.quantity;
        totalPrice += item.price * item.quantity;
    });
    totalItemsElement.textContent = totalItems;
    totalPriceContainer.textContent = totalPrice.toFixed(2);

    // Attach event listeners for quantity changes and removal
    attachEventListeners();
}

// Function to attach event listeners for quantity changes and removal
function attachEventListeners() {
    // Update quantity event listener
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', event => {
            const productId = event.target.dataset.productId;
            updateQuantity(productId, event.target.value);
        });
    });

    // Remove item event listener
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', event => {
            const productId = event.target.dataset.productId;
            removeFromCart(productId);
        });
    });
}

// Function to update quantity
function updateQuantity(productId, newQuantity) {
    const cart = readCart();
    const item = cart.find(item => item.productId === productId);
    if (!item) return renderCartItems();
    const quantity = Number(newQuantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        renderCartItems();
        return;
    }
    item.quantity = quantity;
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCartItems();
}

// Function to remove item from cart
function removeFromCart(productId) {
    // Remove item from cart array
    const cart = readCart().filter(item => item.productId !== productId);
    
    // Update localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Re-render cart items
    renderCartItems();
}

function checkout() {
    alert('Proceeding to checkout...');
}
// Run the renderCartItems function when the page loads
window.onload = renderCartItems;
window.onpageshow = event => {
    if (event.persisted) renderCartItems();
};
window.onstorage = event => {
    if (event.key === 'cart' || event.key === null) renderCartItems();
};
