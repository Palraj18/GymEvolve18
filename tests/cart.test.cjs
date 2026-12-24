// Run with Node.js 18+ using node --test tests/cart.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function element() {
    return {
        children: [],
        dataset: {},
        classList: { add() {} },
        setAttribute(key, value) { this[key] = value; },
        append(...nodes) { this.children.push(...nodes); },
        appendChild(node) { this.append(node); },
        set innerHTML(value) { this.children = []; this.html = value; }
    };
}

function shop() {
    const storage = new Map();
    const fields = {};
    const document = {
        createElement: element,
        getElementById(id) { return fields[id] ??= element(); },
        querySelectorAll() { return []; }
    };
    const localStorage = {
        getItem(key) { return storage.get(key) ?? null; },
        setItem(key, value) { storage.set(key, value); }
    };
    function load(file) {
        const context = { document, localStorage, window: {}, alert() {} };
        const source = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', file), 'utf8');
        vm.runInNewContext(source, context, { filename: file });
        return context;
    }
    return { fields, load, items: () => JSON.parse(localStorage.getItem('cart') || '[]') };
}

test('product and cart pages enforce the same quantity bounds', () => {
    const { load, items } = shop();
    const catalog = load('product.js');
    const add = n => catalog.addToCart('Mat', 20, 'product3', n);
    const invalid = ['', '0', '-1', '2.5', '11', 'abc'];
    invalid.forEach(add);
    assert.deepEqual(items(), []);
    add('4');
    add('6');
    add('1');
    assert.equal(items()[0].quantity, 10);
    const cart = load('cart.js');
    for (const n of invalid) {
        cart.updateQuantity('product3', n);
        assert.equal(items()[0].quantity, 10);
    }
});

test('a cart edit updates totals and removing the last item resets both', () => {
    const { load, fields, items } = shop();
    load('product.js').addToCart('Mat', 20, 'product3', '2');
    const cart = load('cart.js');
    cart.window.onload();
    assert.equal(fields['total-price'].textContent, '40.00');
    cart.updateQuantity('product3', '3');
    assert.equal(fields['total-price'].textContent, '60.00');
    assert.equal(fields['total-items'].textContent, 3);
    cart.removeFromCart('product3');
    assert.equal(fields['total-items'].textContent, '0');
    assert.equal(fields['total-price'].textContent, '0.00');
    assert.deepEqual(items(), []);
});

test('product names stay literal and identify both controls', () => {
    const { load, fields } = shop();
    const name = 'Mat <blue> & bag';
    load('product.js').addToCart(name, 20, 'product3', '1');
    load('cart.js').window.onload();
    const [, details, controls, remove] = fields['cart-items'].children[0].children;
    assert.equal(details.children[0].textContent, name);
    assert.equal(controls.children[0]['aria-label'], 'Quantity for ' + name);
    assert.equal(remove['aria-label'], 'Remove ' + name);
});


test('old catalog and cart tabs preserve newer edits to other products', () => {
    const { load, items, fields } = shop();
    const first = load('product.js');
    const second = load('product.js');
    first.addToCart('Mat', 20, 'mat', 1);
    const cart = load('cart.js');
    second.addToCart('Ball', 5, 'ball', 2);
    assert.deepEqual(items().map(item => item.productId), ['mat', 'ball']);
    cart.updateQuantity('mat', 2);
    assert.equal(fields['total-price'].textContent, '50.00');
    first.addToCart('Band', 3, 'band', 1);
    cart.removeFromCart('mat');
    assert.deepEqual(items().map(item => item.productId), ['ball', 'band']);
    assert.equal(fields['total-price'].textContent, '13.00');
});
