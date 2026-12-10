import { getCurrentUser, signIn, signOut } from "./auth.js";
import { updateCardCount } from "../addtocard.js";

const loginForm = document.getElementById("login-form");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const loginError = document.getElementById("login-error");

const signedInPanel = document.getElementById("signed-in-panel");
const currentUserLabel = document.getElementById("current-user-label");
const currentRoleLabel = document.getElementById("current-role-label");
const adminShortcut = document.getElementById("admin-shortcut");
const signOutBtn = document.getElementById("login-signout-btn");

function getSafeRedirect(role) {
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get("redirect");
    if (redirect && redirect.startsWith("/") && !redirect.startsWith("//")) {
        return redirect;
    }
    if (redirect && redirect.startsWith("./")) {
        return redirect;
    }
    return role === "admin" ? "./admin.html" : "./index.html";
}

function syncSignedInState() {
    const user = getCurrentUser();
    if (!user) {
        signedInPanel?.classList.add("hidden");
        return;
    }

    signedInPanel?.classList.remove("hidden");
    if (currentUserLabel) currentUserLabel.textContent = user.username;
    if (currentRoleLabel) currentRoleLabel.textContent = user.role;

    const isAdminUser = user.role === "admin";
    adminShortcut?.classList.toggle("hidden", !isAdminUser);
    adminShortcut?.classList.toggle("inline-flex", isAdminUser);
}

loginForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    loginError?.classList.add("hidden");

    const result = signIn(usernameInput?.value, passwordInput?.value);
    if (!result.ok) {
        if (loginError) {
            loginError.textContent = result.error;
            loginError.classList.remove("hidden");
        }
        return;
    }

    updateCardCount();
    window.location.href = getSafeRedirect(result.user.role);
});

document.querySelectorAll("button[data-demo-user]").forEach((button) => {
    button.addEventListener("click", () => {
        if (usernameInput) usernameInput.value = button.dataset.demoUser || "";
        if (passwordInput) passwordInput.value = button.dataset.demoPass || "";
        loginError?.classList.add("hidden");
    });
});

signOutBtn?.addEventListener("click", () => {
    signOut();
    updateCardCount();
    syncSignedInState();
});

syncSignedInState();
