function addToCart(productName, price, productId, quantity) {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const productImage = `assets/images/${productId}.jpg`; // Assuming the image filename is the productId (e.g., product1.jpg)
    
    const existingProductIndex = cart.findIndex(item => item.productId === productId);

    const amount = Number(quantity);
    if (!Number.isInteger(amount) || amount < 1 || amount > 10) {
        alert('Enter a whole number from 1 to 10.');
        return;
    }

    if (existingProductIndex !== -1) {
        if (cart[existingProductIndex].quantity + amount > 10) {
            alert('You can have up to 10 of this product in your cart.');
            return;
        }
        cart[existingProductIndex].quantity += amount;
    } else {
        cart.push({
            productName: productName,
            price: price,
            quantity: amount,
            productId: productId,
            image: productImage // Storing the image path
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    alert(`${productName} added to cart!`);
}
