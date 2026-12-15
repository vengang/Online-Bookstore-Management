import { getBooks, decrementBookStock, recordOrder } from "../store/booksStore.js";
import { getCurrentUser, getLoginUrl } from "./auth.js";
import { showAlert } from "../components/customAlert.js";
import {
    getCard,
    updateCardItemQuantity,
    removeFromCard,
    clearCard,
    updateCardCount
} from "../store/cartStore.js";

const DISCOUNT_THRESHOLD = 50;
const DISCOUNT_RATE = 0.10;

const cartItemsContainer = document.getElementById("cart-items");
const cartAuthRequired = document.getElementById("cart-auth-required");
const cartAuthLink = document.getElementById("cart-auth-link");
const cartEmpty = document.getElementById("cart-empty");
const cartContent = document.getElementById("cart-content");
const cartSubtitle = document.getElementById("cart-subtitle");
const clearCartBtn = document.getElementById("clear-cart-btn");

const summaryQty = document.getElementById("summary-qty");
const summarySubtotal = document.getElementById("summary-subtotal");
const discountRow = document.getElementById("discount-row");
const summaryDiscount = document.getElementById("summary-discount");
const summaryTotal = document.getElementById("summary-total");
const discountBanner = document.getElementById("discount-banner");

const checkoutBtn = document.getElementById("checkout-btn");
const checkoutSuccess = document.getElementById("checkout-success");
const checkoutSummaryText = document.getElementById("checkout-summary-text");
const checkoutNameInput = document.getElementById("checkout-name");
const checkoutAddressInput = document.getElementById("checkout-address");
const checkoutPaymentSelect = document.getElementById("checkout-payment");
// add to card 
function hydrateCartItem(item) {
    const latest = getBooks().find((b) => b.id === item.id);
    if (!latest) return item;
    return {
        ...latest,
        quantity: item.quantity
    };
}
// render
function createCartItemRow(item) {
    const lineTotal = item.price * item.quantity;
    const atMin = item.quantity <= 1;
    const atMax = item.quantity >= item.stock;

    return `
        <article class="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-row gap-3.5 sm:gap-5">
            <a href="./book-detail.html?id=${item.id}" class="w-20 sm:w-28 aspect-[4/5] shrink-0 rounded-xl overflow-hidden bg-slate-100 block">
                <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover">
            </a>

            <div class="flex-1 min-w-0 flex flex-col justify-between gap-4">
                <div class="flex flex-wrap items-start justify-between gap-3">
                    <div class="min-w-0">
                        <span class="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs font-medium">
                            ${item.category}
                        </span>
                        <h2 class="mt-1.5 font-bold text-lg text-slate-900 leading-snug">
                            <a href="./book-detail.html?id=${item.id}" class="hover:text-blue-600 transition-colors">
                                ${item.title}
                            </a>
                        </h2>
                        <p class="text-sm text-slate-500 mt-0.5">
                            by ${item.author}
                        </p>
                        <p class="text-xs text-slate-400 mt-1">
                            $${item.price.toFixed(2)} each &middot; ${item.stock} in stock
                        </p>
                    </div>

                    <div class="text-right">
                        <p class="text-lg font-bold text-slate-900">
                            $${lineTotal.toFixed(2)}
                        </p>
                    </div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
                    <div class="inline-flex items-center h-10 rounded-xl border border-slate-200 bg-white">
                        <button
                            type="button"
                            data-cart-action="decrease"
                            data-id="${item.id}"
                            aria-label="Decrease quantity for ${item.title}"
                            ${atMin ? "disabled" : ""}
                            class="w-10 h-full flex items-center justify-center text-slate-500 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 12h-15" />
                            </svg>
                        </button>

                        <span class="w-9 text-center text-sm font-semibold text-slate-900 select-none">
                            ${item.quantity}
                        </span>

                        <button
                            type="button"
                            data-cart-action="increase"
                            data-id="${item.id}"
                            aria-label="Increase quantity for ${item.title}"
                            ${atMax ? "disabled" : ""}
                            class="w-10 h-full flex items-center justify-center text-slate-600 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                        </button>
                    </div>

                    <button
                        type="button"
                        data-cart-action="remove"
                        data-id="${item.id}"
                        class="text-xs sm:text-sm font-medium text-red-600 hover:text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-50 transition cursor-pointer">
                        Remove
                    </button>
                </div>
            </div>
        </article>
    `;
}
// calcul datail price of card
function calculateTotals(items) {
    const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const qualifiesForDiscount = subtotal >= DISCOUNT_THRESHOLD;
    const discount = qualifiesForDiscount ? subtotal * DISCOUNT_RATE : 0;
    const total = subtotal - discount;

    return { totalQty, subtotal, qualifiesForDiscount, discount, total };
}
// display all fun 
function renderCart() {
    if (!cartItemsContainer) return;

    const user = getCurrentUser();
    // check login status
    if (!user) {
        if (cartSubtitle) {
            cartSubtitle.textContent = "Sign in required to manage your cart";
        }
        if (cartAuthLink && typeof window !== "undefined") {
            cartAuthLink.setAttribute("href", getLoginUrl(`${window.location.pathname}${window.location.search}`));
        }

        cartAuthRequired?.classList.remove("hidden");
        cartEmpty?.classList.add("hidden");
        cartContent?.classList.add("hidden");
        cartContent?.classList.remove("grid");
        clearCartBtn?.classList.add("hidden");
        updateCardCount();
        return;
    }

    cartAuthRequired?.classList.add("hidden");

    if (checkoutNameInput && !checkoutNameInput.value) {
        checkoutNameInput.value = user.name || user.username;
    }

    // get card item 
    const items = getCard().map(hydrateCartItem);
    const { totalQty, subtotal, qualifiesForDiscount, discount, total } = calculateTotals(items);

    if (cartSubtitle) {
        cartSubtitle.textContent = `${totalQty} ${totalQty === 1 ? "item" : "items"} in your cart`;
    }
    // add and remove visivle part
    const isEmpty = items.length === 0;
    cartEmpty?.classList.toggle("hidden", !isEmpty);
    cartContent?.classList.toggle("hidden", isEmpty);
    cartContent?.classList.toggle("grid", !isEmpty);
    clearCartBtn?.classList.toggle("hidden", isEmpty);

    if (isEmpty) {
        cartItemsContainer.innerHTML = "";
        updateCardCount();
        return;
    }

    cartItemsContainer.innerHTML = items.map(createCartItemRow).join("");

    if (summaryQty) summaryQty.textContent = String(totalQty);
    if (summarySubtotal) summarySubtotal.textContent = `$${subtotal.toFixed(2)}`;
    if (summaryDiscount) summaryDiscount.textContent = `-$${discount.toFixed(2)}`;
    if (summaryTotal) summaryTotal.textContent = `$${total.toFixed(2)}`;

    discountRow?.classList.toggle("hidden", !qualifiesForDiscount);
    discountRow?.classList.toggle("flex", qualifiesForDiscount);

    if (discountBanner) {
        if (qualifiesForDiscount) {
            discountBanner.className = "mt-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-800";
            discountBanner.textContent = `10% bookstore discount applied — you saved $${discount.toFixed(2)}!`;
        } else {
            const remaining = DISCOUNT_THRESHOLD - subtotal;
            discountBanner.className = "mt-4 rounded-xl bg-blue-50 border border-blue-100 px-3.5 py-2.5 text-xs text-blue-800";
            discountBanner.textContent = `Add $${remaining.toFixed(2)} more to unlock a 10% bookstore discount.`;
        }
    }

    updateCardCount();
}

cartItemsContainer?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-cart-action]");
    if (!button) return;

    const action = button.dataset.cartAction;
    const bookId = button.dataset.id;
    const currentItem = getCard().find((entry) => entry.id === bookId);

    if (!currentItem) return;

    checkoutSuccess?.classList.add("hidden");

    if (action === "increase") {
        if (!updateCardItemQuantity(bookId, currentItem.quantity + 1)) {
            showAlert(`Only ${currentItem.stock} copies available in stock.`, "error", { title: "Not enough stock" });
        }
    } else if (action === "decrease") {
        updateCardItemQuantity(bookId, currentItem.quantity - 1);
    } else if (action === "remove") {
        removeFromCard(bookId);
        showAlert(`Removed "${currentItem.title}" from your cart.`, "info");
    }

    renderCart();
});

clearCartBtn?.addEventListener("click", () => {
    clearCard();
    checkoutSuccess?.classList.add("hidden");
    showAlert("Your cart has been cleared.", "info");
    renderCart();
});

checkoutBtn?.addEventListener("click", () => {
    const user = getCurrentUser();
    if (!user) return;

    const items = getCard().map(hydrateCartItem);
    if (items.length === 0) return;

    const customerName = (checkoutNameInput?.value || user.name || user.username).trim();
    const address = (checkoutAddressInput?.value || "").trim();
    const paymentMethod = checkoutPaymentSelect?.value || "Cash on Delivery";

    if (checkoutAddressInput && !address) {
        showAlert("Please enter your delivery address before placing the order.", "warning", {
            title: "Address required"
        });
        checkoutAddressInput.focus();
        return;
    }

    const { totalQty, subtotal, discount, total } = calculateTotals(items);
    const orderId = `ORD-${Date.now().toString().slice(-6)}`;
    decrementBookStock(items);
    recordOrder({
        id: orderId,
        username: user.username,
        customerName,
        address: address || "Store Pickup / Standard Delivery",
        paymentMethod,
        status: "Processing",
        itemCount: totalQty,
        subtotal,
        discount,
        total,
        createdAt: new Date().toISOString(),
        items: items.map((item) => ({
            id: item.id,
            title: item.title,
            author: item.author,
            image: item.image,
            quantity: item.quantity,
            price: item.price
        }))
    });
    clearCard();
    if (checkoutAddressInput) checkoutAddressInput.value = "";
    renderCart();

    if (checkoutSummaryText) {
        checkoutSummaryText.textContent = `Order ${orderId} confirmed (${totalQty} ${totalQty === 1 ? "book" : "books"}, $${total.toFixed(2)} via ${paymentMethod}).`;
    }
    checkoutSuccess?.classList.remove("hidden");
    showAlert(`Order ${orderId} placed successfully!`, "success", {
        title: "Order Confirmed",
        actionLabel: "View Orders",
        actionHref: "./orders.html"
    });
});

renderCart();
