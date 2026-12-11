const AUTH_STORAGE_KEY = "booknest_auth_user";
const ACCOUNT_OVERRIDES_KEY = "booknest_account_overrides";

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

function getAccountOverrides() {
    try {
        const raw = localStorage.getItem(ACCOUNT_OVERRIDES_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
        return {};
    }
}

function getEffectiveAccounts() {
    const overrides = getAccountOverrides();
    return STATIC_ACCOUNTS.map((acc) => ({
        ...acc,
        ...(overrides[acc.username] || {})
    }));
}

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
    const account = getEffectiveAccounts().find(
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

export function updateAccountProfile({ name, currentPassword, newPassword }) {
    const session = getCurrentUser();
    if (!session) {
        return { ok: false, error: "Please sign in first." };
    }

    const account = getEffectiveAccounts().find((acc) => acc.username === session.username);
    if (!account) {
        return { ok: false, error: "Account not found." };
    }

    const trimmedName = String(name || "").trim();
    if (!trimmedName) {
        return { ok: false, error: "Display name cannot be empty." };
    }

    const nextOverride = {
        ...getAccountOverrides()[session.username],
        name: trimmedName
    };

    if (newPassword) {
        if (currentPassword !== account.password) {
            return { ok: false, error: "Current password is incorrect." };
        }
        if (String(newPassword).length < 4) {
            return { ok: false, error: "New password must be at least 4 characters." };
        }
        nextOverride.password = String(newPassword);
    }

    const allOverrides = getAccountOverrides();
    allOverrides[session.username] = nextOverride;
    localStorage.setItem(ACCOUNT_OVERRIDES_KEY, JSON.stringify(allOverrides));

    const updatedSession = {
        ...session,
        name: trimmedName
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedSession));
    return { ok: true, user: updatedSession };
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
