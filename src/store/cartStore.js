import { getCurrentUser, getLoginUrl } from "../js/auth.js";
import { showAlert, showAuthPrompt } from "../components/customAlert.js";

function getCartStorageKey() {
    const user = getCurrentUser();
    return user ? `card_${user.username}` : null;
}

// get card from localstorage for current signed-in user
export function getCard() {
    const key = getCartStorageKey();
    if (!key) return [];
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}
// save card
export function saveCard(card) {
    const key = getCartStorageKey();
    if (!key) return;
    localStorage.setItem(key, JSON.stringify(card));
}

// update quantity for an existing cart item
export function updateCardItemQuantity(bookId, newQuantity) {
    if (!getCurrentUser() || !Number.isInteger(newQuantity) || newQuantity < 1) {
        return false;
    }

    const card = getCard();
    const item = card.find(entry => entry.id === bookId);
    if (!item || newQuantity > item.stock) {
        return false;
    }

    item.quantity = newQuantity;
    saveCard(card);
    updateCardCount();
    return true;
}

// remove a book from cart
export function removeFromCard(bookId) {
    const card = getCard().filter(item => item.id !== bookId);
    saveCard(card);
    updateCardCount();
    return card;
}

// clear all items from cart
export function clearCard() {
    saveCard([]);
    updateCardCount();
}

// add book to card
export function addToCard(book, quantity) {
    const user = getCurrentUser();
    if (!user) {
        const currentPath = typeof window !== "undefined" && window.location
            ? `${window.location.pathname}${window.location.search}`
            : "";
        showAuthPrompt({
            title: "Sign in required",
            message: "Please sign in with your user or admin account to add books to your cart.",
            loginUrl: getLoginUrl(currentPath)
        });
        return false;
    }

    if (!book || !Number.isInteger(quantity) || quantity < 1) {
        showAlert("Please choose a valid quantity.", "warning", { title: "Invalid quantity" });
        return false;
    }
    // existing book
    const card = getCard();

    // find books
    const existingBook = card.find(item => item.id === book.id);

    // total
    const newqty = existingBook ? existingBook.quantity + quantity : quantity;

    // check stock
    if (newqty > book.stock) {
        showAlert(`Only ${book.stock} copies available in stock.`, "error", { title: "Not enough stock" });
        return false;
    }

    // check book already added
    if (existingBook) {
        existingBook.quantity = newqty;
    } else {
        // add to card
        card.push({
            ...book, quantity: quantity
        });
    }

    saveCard(card);
    updateCardCount();
    showAlert(`"${book.title}" was added to your cart.`, "success", {
        title: "Added to Cart",
        actionLabel: "View Cart",
        actionHref: "./cart.html"
    });
    return true;
}

export function updateCardCount() {
    // get card count elements across pages
    const cardCounts = document.querySelectorAll('#cardCount, #cartCount');
    if (cardCounts.length === 0) return;
    const card = getCard();
    // total qty
    const totalQty = card.reduce((total, item) => {
        return total + item.quantity;
    }, 0);
    // display total qty
    cardCounts.forEach(el => {
        el.textContent = totalQty;
    });
}

export {
    addToCard as addToCart,
    updateCardCount as updateCartCount,
    getCard as getCart,
    saveCard as saveCart,
    updateCardItemQuantity as updateCartItemQuantity,
    removeFromCard as removeFromCart,
    clearCard as clearCart
};