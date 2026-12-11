const CONTAINER_ID = "booknest-toast-container";
const MODAL_ID = "booknest-alert-modal";

const VARIANT_STYLES = {
    success: {
        wrapper: "border-emerald-200 bg-white text-slate-900",
        badge: "bg-emerald-50 text-emerald-600",
        bar: "bg-emerald-500",
        icon: `<path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />`
    },
    error: {
        wrapper: "border-red-200 bg-white text-slate-900",
        badge: "bg-red-50 text-red-600",
        bar: "bg-red-500",
        icon: `<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />`
    },
    warning: {
        wrapper: "border-amber-200 bg-white text-slate-900",
        badge: "bg-amber-50 text-amber-600",
        bar: "bg-amber-500",
        icon: `<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />`
    },
    info: {
        wrapper: "border-blue-200 bg-white text-slate-900",
        badge: "bg-blue-50 text-blue-600",
        bar: "bg-blue-600",
        icon: `<path stroke-linecap="round" stroke-linejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />`
    }
};

function canRenderDom() {
    return (
        typeof document !== "undefined" &&
        Boolean(document.body) &&
        typeof document.createElement === "function"
    );
}

function getToastContainer() {
    let container = document.getElementById(CONTAINER_ID);
    if (!container) {
        container = document.createElement("div");
        container.id = CONTAINER_ID;
        container.className = "fixed bottom-5 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col-reverse gap-2.5 pointer-events-none";
        document.body.appendChild(container);
    }
    return container;
}

function dismissToast(toast) {
    if (!toast || !toast.parentNode) return;
    toast.classList.add("opacity-0", "translate-y-4");
    setTimeout(() => {
        toast.remove();
    }, 200);
}

export function showAlert(message, type = "info", options = {}) {
    if (!canRenderDom()) return;

    const variant = VARIANT_STYLES[type] || VARIANT_STYLES.info;
    const {
        title = "",
        duration = 3500,
        actionLabel = "",
        actionHref = ""
    } = options;

    const container = getToastContainer();
    const toast = document.createElement("div");
    toast.setAttribute("role", type === "error" ? "alert" : "status");
    toast.setAttribute("aria-live", "polite");
    toast.className = `pointer-events-auto relative overflow-hidden rounded-2xl border shadow-lg p-4 transition-all duration-200 opacity-0 translate-y-4 ${variant.wrapper}`;

    toast.innerHTML = `
        <div class="absolute inset-y-0 left-0 w-1 ${variant.bar}"></div>
        <div class="flex items-start gap-3 pl-1">
            <span class="w-9 h-9 rounded-xl shrink-0 grid place-items-center ${variant.badge}">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    ${variant.icon}
                </svg>
            </span>

            <div class="flex-1 min-w-0 pt-0.5">
                ${title ? `<p class="text-sm font-semibold text-slate-900">${title}</p>` : ""}
                <p class="text-sm text-slate-600 ${title ? "mt-0.5" : "font-medium text-slate-800"}">${message}</p>
                ${actionLabel && actionHref ? `
                    <a href="${actionHref}"
                        class="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-blue-600 hover:text-blue-700">
                        ${actionLabel} &rarr;
                    </a>
                ` : ""}
            </div>

            <button type="button" data-toast-close aria-label="Close notification"
                class="w-7 h-7 rounded-lg grid place-items-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    `;

    container.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.remove("opacity-0", "translate-y-4");
    });

    const closeBtn = toast.querySelector("[data-toast-close]");
    closeBtn?.addEventListener("click", () => dismissToast(toast));

    if (duration > 0) {
        setTimeout(() => dismissToast(toast), duration);
    }
}

export function showAuthPrompt({
    title = "Sign in required",
    message = "Please sign in first to add books to your cart.",
    loginUrl = "./login.html"
} = {}) {
    if (!canRenderDom()) return;

    document.getElementById(MODAL_ID)?.remove();

    const overlay = document.createElement("div");
    overlay.id = MODAL_ID;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "booknest-modal-title");
    overlay.className = "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs";

    overlay.innerHTML = `
        <div class="w-full max-w-sm rounded-2xl bg-white border border-slate-200 shadow-xl p-6 text-center">
            <div class="w-12 h-12 mx-auto rounded-2xl bg-blue-50 text-blue-600 grid place-items-center">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round"
                        d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                </svg>
            </div>

            <h2 id="booknest-modal-title" class="font-serif text-xl font-bold text-slate-900 mt-4">
                ${title}
            </h2>
            <p class="text-sm text-slate-500 mt-1.5">
                ${message}
            </p>

            <div class="mt-6 flex items-center gap-2.5">
                <button type="button" data-modal-cancel
                    class="flex-1 h-10 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition cursor-pointer">
                    Cancel
                </button>
                <a href="${loginUrl}"
                    class="flex-1 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center transition">
                    Sign In
                </a>
            </div>
        </div>
    `;

    function closeModal() {
        document.removeEventListener("keydown", onKeyDown);
        overlay.remove();
    }

    function onKeyDown(event) {
        if (event.key === "Escape") closeModal();
    }

    overlay.addEventListener("click", (event) => {
        if (event.target === overlay) closeModal();
    });
    overlay.querySelector("[data-modal-cancel]")?.addEventListener("click", closeModal);
    document.addEventListener("keydown", onKeyDown);

    document.body.appendChild(overlay);
}
