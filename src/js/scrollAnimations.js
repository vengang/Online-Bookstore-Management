const VERTICAL_DYNAMIC_CONTAINERS = [
    "#book-list",
    "#book-list-all",
    "#book-list-view",
    "#cart-items",
    "#orders-list",
    "#book-detail"
];

const HORIZONTAL_CONTAINERS = [
    "#latest-books",
    "#similar-books"
];

function canUseScrollObserver() {
    return typeof window !== "undefined" && typeof document !== "undefined" && Boolean(document.body);
}

function isInOrAboveViewport(el) {
    if (typeof el.getBoundingClientRect !== "function") return false;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    const vh = window.innerHeight || 800;
    return rect.top < vh * 0.96;
}

function createRevealObserver() {
    if (typeof IntersectionObserver === "undefined") {
        return null;
    }

    return new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        },
        {
            threshold: 0.01,
            rootMargin: "0px 0px -12px 0px"
        }
    );
}

function registerRevealElement(el, observer, delayMs = 0) {
    if (!el || el.dataset.revealBound === "true") return;
    el.dataset.revealBound = "true";
    el.classList.add("reveal-on-scroll");

    if (delayMs > 0) {
        el.style.setProperty("--reveal-delay", `${delayMs}ms`);
    }

    if (!observer || isInOrAboveViewport(el)) {
        el.classList.add("is-visible");
        return;
    }

    observer.observe(el);
}

function revealVisiblePendingElements(observer) {
    const pending = document.querySelectorAll(".reveal-on-scroll:not(.is-visible)");
    pending.forEach((el) => {
        if (isInOrAboveViewport(el)) {
            el.classList.add("is-visible");
            observer?.unobserve(el);
        }
    });
}

function observeStaticElements(observer) {
    // Animate compact blocks/headers/footers rather than tall wrapper sections containing large grids
    const targets = document.querySelectorAll(
        "#why > div > div, #about .rounded-2xl, footer > div, [data-reveal]"
    );
    targets.forEach((el, index) => {
        registerRevealElement(el, observer, (index % 3) * 70);
    });

    const hero = document.querySelector("#home");
    if (hero) {
        Array.from(hero.querySelectorAll(":scope > div > div")).forEach((col, index) => {
            registerRevealElement(col, observer, index * 90);
        });
    }
}

function observeContainerChildren(container, observer) {
    if (!container) return;
    const children = Array.from(container.children);
    children.forEach((child, index) => {
        const stagger = (index % 4) * 60;
        registerRevealElement(child, observer, stagger);
    });
}

function initHeaderScrollAndBackToTop() {
    const header = document.querySelector("header");
    let backToTopBtn = document.getElementById("back-to-top-btn");

    if (!backToTopBtn && typeof document.createElement === "function") {
        backToTopBtn = document.createElement("button");
        backToTopBtn.id = "back-to-top-btn";
        backToTopBtn.type = "button";
        backToTopBtn.setAttribute("aria-label", "Back to top");
        backToTopBtn.className =
            "fixed bottom-5 right-5 z-40 w-11 h-11 rounded-full bg-[#101a2e] text-white shadow-lg grid place-items-center opacity-0 pointer-events-none translate-y-3 hover:bg-[#2a44d4] transition-all duration-200 cursor-pointer";
        backToTopBtn.innerHTML = `
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
            </svg>
        `;
        backToTopBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
        document.body.appendChild(backToTopBtn);
    }

    const onScroll = () => {
        const y = window.scrollY || 0;
        if (header) {
            header.classList.toggle("header-scrolled", y > 10);
        }
        if (backToTopBtn) {
            const show = y > 360;
            backToTopBtn.classList.toggle("opacity-0", !show);
            backToTopBtn.classList.toggle("pointer-events-none", !show);
            backToTopBtn.classList.toggle("translate-y-3", !show);
        }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
}

function observeHorizontalContainer(container, observer) {
    if (!container) return;
    const children = Array.from(container.children);
    if (children.length === 0) return;

    const revealAllChildren = () => {
        children.forEach((child) => child.classList.add("is-visible"));
    };

    children.forEach((child, index) => {
        if (child.dataset.revealBound === "true") return;
        child.dataset.revealBound = "true";
        child.classList.add("reveal-on-scroll");
        child.style.setProperty("--reveal-delay", `${(index % 4) * 60}ms`);
    });

    if (!observer || isInOrAboveViewport(container)) {
        revealAllChildren();
        return;
    }

    const rowObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                revealAllChildren();
                rowObserver.unobserve(container);
            });
        },
        { threshold: 0.01, rootMargin: "0px 0px -12px 0px" }
    );
    rowObserver.observe(container);
}

function initHorizontalScrollControls() {
    document.querySelectorAll("[data-scroll-controls]").forEach((controls) => {
        const targetId = controls.dataset.scrollControls;
        const target = targetId ? document.getElementById(targetId) : null;
        if (!target) return;

        const prevBtn = controls.querySelector('[data-scroll-dir="prev"]');
        const nextBtn = controls.querySelector('[data-scroll-dir="next"]');

        const updateControls = () => {
            const canScroll = target.scrollWidth > target.clientWidth + 2;
            controls.classList.toggle("hidden", !canScroll);
            controls.classList.toggle("flex", canScroll);

            if (!canScroll) return;

            if (prevBtn) {
                prevBtn.disabled = target.scrollLeft <= 2;
            }
            if (nextBtn) {
                nextBtn.disabled = target.scrollLeft + target.clientWidth >= target.scrollWidth - 2;
            }
        };

        const scrollByStep = (direction) => {
            const firstCard = target.querySelector("article");
            const cardWidth = firstCard && typeof firstCard.getBoundingClientRect === "function"
                ? firstCard.getBoundingClientRect().width + 20
                : 280;
            const step = Math.max(240, cardWidth);

            if (typeof target.scrollBy === "function") {
                target.scrollBy({ left: direction * step, behavior: "smooth" });
            } else {
                target.scrollLeft += direction * step;
            }
        };

        prevBtn?.addEventListener("click", () => scrollByStep(-1));
        nextBtn?.addEventListener("click", () => scrollByStep(1));
        target.addEventListener("scroll", updateControls, { passive: true });
        window.addEventListener("resize", updateControls, { passive: true });

        if (typeof MutationObserver !== "undefined") {
            const mo = new MutationObserver(() => requestAnimationFrame(updateControls));
            mo.observe(target, { childList: true });
        }

        requestAnimationFrame(updateControls);
    });
}

export function initScrollAnimations() {
    if (!canUseScrollObserver()) return;

    const observer = createRevealObserver();
    observeStaticElements(observer);

    VERTICAL_DYNAMIC_CONTAINERS.forEach((selector) => {
        const container = document.querySelector(selector);
        if (!container) return;

        observeContainerChildren(container, observer);

        if (typeof MutationObserver !== "undefined") {
            const mutationObserver = new MutationObserver(() => {
                observeContainerChildren(container, observer);
            });
            mutationObserver.observe(container, { childList: true });
        }
    });

    HORIZONTAL_CONTAINERS.forEach((selector) => {
        const container = document.querySelector(selector);
        if (!container) return;

        observeHorizontalContainer(container, observer);

        if (typeof MutationObserver !== "undefined") {
            const mutationObserver = new MutationObserver(() => {
                observeHorizontalContainer(container, observer);
            });
            mutationObserver.observe(container, { childList: true });
        }
    });

    // Re-check when view toggles or async sections unhide (e.g. list-view, cart-content, admin-workspace)
    document.addEventListener("click", () => {
        requestAnimationFrame(() => revealVisiblePendingElements(observer));
    });

    initHorizontalScrollControls();
    initHeaderScrollAndBackToTop();
}
