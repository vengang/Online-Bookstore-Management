import { getBooks, getOrders } from "../store/booksStore.js";
import { getCard, updateCardCount } from "../store/cartStore.js";
import { getCurrentUser, updateAccountProfile, signOut, getLoginUrl } from "./auth.js";
import { showAlert } from "../components/customAlert.js";

const authRequired = document.getElementById("account-auth-required");
const authLink = document.getElementById("account-auth-link");
const accountContent = document.getElementById("account-content");

const avatarEl = document.getElementById("account-avatar");
const nameHeading = document.getElementById("account-name-heading");
const roleBadge = document.getElementById("account-role-badge");
const usernameText = document.getElementById("account-username-text");
const adminBtn = document.getElementById("account-admin-btn");
const signOutBtn = document.getElementById("account-signout-btn");

const ordersCountEl = document.getElementById("account-orders-count");
const cartCountEl = document.getElementById("account-cart-count");
const totalSpentEl = document.getElementById("account-total-spent");

const profileForm = document.getElementById("account-profile-form");
const nameInput = document.getElementById("acc-name");
const currentPwInput = document.getElementById("acc-current-password");
const newPwInput = document.getElementById("acc-new-password");

function getInitials(name, username) {
    const source = (name || username || "U").trim();
    const parts = source.split(/\s+/);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
}

function renderAccount() {
    const user = getCurrentUser();
    if (!user) {
        if (authLink && typeof window !== "undefined") {
            authLink.setAttribute("href", getLoginUrl(`${window.location.pathname}${window.location.search}`));
        }
        authRequired?.classList.remove("hidden");
        accountContent?.classList.add("hidden");
        return;
    }

    authRequired?.classList.add("hidden");
    accountContent?.classList.remove("hidden");

    const isAdminUser = user.role === "admin";
    if (avatarEl) avatarEl.textContent = getInitials(user.name, user.username);
    if (nameHeading) nameHeading.textContent = user.name || user.username;
    if (usernameText) usernameText.textContent = `@${user.username}`;
    if (nameInput) nameInput.value = user.name || user.username;

    if (roleBadge) {
        roleBadge.textContent = isAdminUser ? "Admin Account" : "User Account";
        roleBadge.className = isAdminUser
            ? "px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700"
            : "px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700";
    }

    adminBtn?.classList.toggle("hidden", !isAdminUser);
    adminBtn?.classList.toggle("inline-flex", isAdminUser);

    const orders = getOrders().filter((order) => order.username === user.username);
    const activeOrders = orders.filter((order) => order.status !== "Cancelled");
    const spent = activeOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);

    const cartQty = getCard().reduce((sum, item) => sum + Number(item.quantity || 0), 0);

    if (ordersCountEl) ordersCountEl.textContent = String(orders.length);
    if (cartCountEl) cartCountEl.textContent = String(cartQty);
    if (totalSpentEl) totalSpentEl.textContent = `$${spent.toFixed(2)}`;
}

profileForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const res = updateAccountProfile({
        name: nameInput?.value,
        currentPassword: currentPwInput?.value,
        newPassword: newPwInput?.value
    });

    if (!res.ok) {
        showAlert(res.error, "error", { title: "Update Failed" });
        return;
    }

    if (currentPwInput) currentPwInput.value = "";
    if (newPwInput) newPwInput.value = "";
    renderAccount();
    showAlert("Your account settings have been saved.", "success", { title: "Account Updated" });
});

signOutBtn?.addEventListener("click", () => {
    signOut();
    updateCardCount();
    window.location.href = "./login.html";
});

void getBooks;
renderAccount();
