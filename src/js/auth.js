const AUTH_STORAGE_KEY = "booknest_auth_user";

// Static demo accounts (username & password)
export const STATIC_ACCOUNTS = [
    {
        username: "user",
        password: "user123",
        role: "user",
        name: "Reader User"
    },
    {
        username: "admin",
        password: "admin123",
        role: "admin",
        name: "Store Admin"
    }
];

export function getCurrentUser() {
    try {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function isSignedIn() {
    return Boolean(getCurrentUser());
}

export function isAdmin() {
    const user = getCurrentUser();
    return user?.role === "admin";
}

export function signIn(username, password) {
    const normalized = String(username || "").trim();
    const account = STATIC_ACCOUNTS.find(
        (acc) => acc.username === normalized && acc.password === password
    );

    if (!account) {
        return { ok: false, error: "Invalid username or password." };
    }

    const sessionUser = {
        username: account.username,
        role: account.role,
        name: account.name
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionUser));
    return { ok: true, user: sessionUser };
}

export function signOut() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function getLoginUrl(redirectTarget) {
    if (redirectTarget) {
        return `./login.html?redirect=${encodeURIComponent(redirectTarget)}`;
    }
    return "./login.html";
}
