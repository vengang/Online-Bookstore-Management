import { getBooks, getOrders, updateOrderStatus, deleteOrder } from "../store/booksStore.js";
import { getCurrentUser, getLoginUrl } from "./auth.js";
import { showAlert } from "../components/customAlert.js";

const STATUS_BADGE_CLASSES = {
    Processing: "bg-blue-50 text-blue-700 border-blue-200",
    Shipped: "bg-amber-50 text-amber-700 border-amber-200",
    Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Cancelled: "bg-red-50 text-red-700 border-red-200"
};

const ordersHeading = document.getElementById("orders-heading");
const ordersSubtitle = document.getElementById("orders-subtitle");
const filterBar = document.getElementById("orders-filter-bar");
const filterButtons = document.querySelectorAll(".order-filter-btn");

const authRequired = document.getElementById("orders-auth-required");
const authLink = document.getElementById("orders-auth-link");
const emptyState = document.getElementById("orders-empty");
const ordersList = document.getElementById("orders-list");

let activeStatusFilter = "All";

function resolveBookCover(item) {
    if (item.image) return item.image;
    const match = getBooks().find((b) => b.id === item.id);
    return match ? match.image : "";
}

function createOrderCard(order, isAdminView) {
    const status = order.status || "Processing";
    const badgeClass = STATUS_BADGE_CLASSES[status] || STATUS_BADGE_CLASSES.Processing;
    const createdDate = new Date(order.createdAt).toLocaleString();
    const items = Array.isArray(order.items) ? order.items : [];

    const adminStatusControl = isAdminView
        ? `
            <label class="inline-flex items-center gap-2 text-xs text-slate-600">
                <span>Status:</span>
                <select data-order-status="${order.id}"
                    class="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 outline-none focus:border-blue-600">
                    <option value="Processing" ${status === "Processing" ? "selected" : ""}>Processing</option>
                    <option value="Shipped" ${status === "Shipped" ? "selected" : ""}>Shipped</option>
                    <option value="Delivered" ${status === "Delivered" ? "selected" : ""}>Delivered</option>
                    <option value="Cancelled" ${status === "Cancelled" ? "selected" : ""}>Cancelled</option>
                </select>
            </label>
            <button type="button" data-delete-order="${order.id}"
                class="h-8 px-3 rounded-lg border border-red-200 bg-white text-xs font-medium text-red-600 hover:bg-red-50 transition cursor-pointer">
                Delete
            </button>
        `
        : "";

    const userCancelBtn = !isAdminView && status === "Processing"
        ? `
            <button type="button" data-cancel-order="${order.id}"
                class="h-8 px-3 rounded-lg border border-red-200 bg-white text-xs font-medium text-red-600 hover:bg-red-50 transition cursor-pointer">
                Cancel Order
            </button>
        `
        : "";

    return `
        <article class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div class="px-5 py-4 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <span class="font-mono font-bold text-slate-900">${order.id}</span>
                    <span class="text-xs text-slate-500">${createdDate}</span>
                    ${isAdminView ? `<span class="text-xs font-medium text-blue-600">Customer: ${order.username}</span>` : ""}
                </div>

                <div class="flex flex-wrap items-center gap-2.5">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-semibold ${badgeClass}">
                        ${status}
                    </span>
                    ${adminStatusControl}
                    ${userCancelBtn}
                </div>
            </div>

            <div class="p-5 space-y-4">
                <div class="divide-y divide-slate-100">
                    ${items.map((item) => {
                        const cover = resolveBookCover(item);
                        const lineTotal = Number(item.price || 0) * Number(item.quantity || 1);
                        return `
                            <div class="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                                <div class="flex items-center gap-3.5 min-w-0">
                                    ${cover ? `
                                        <a href="./book-detail.html?id=${item.id}" class="w-12 h-16 rounded-lg overflow-hidden bg-slate-100 shrink-0 block">
                                            <img src="${cover}" alt="${item.title}" class="w-full h-full object-cover" />
                                        </a>
                                    ` : ""}
                                    <div class="min-w-0">
                                        <a href="./book-detail.html?id=${item.id}" class="font-semibold text-sm text-slate-900 hover:text-blue-600 transition-colors block truncate">
                                            ${item.title}
                                        </a>
                                        <p class="text-xs text-slate-500 mt-0.5">
                                            Qty ${item.quantity} &times; $${Number(item.price || 0).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                                <span class="text-sm font-semibold text-slate-900 shrink-0">$${lineTotal.toFixed(2)}</span>
                            </div>
                        `;
                    }).join("")}
                </div>

                <div class="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
                    <div class="space-y-0.5">
                        ${order.customerName ? `<p><strong class="text-slate-700">Recipient:</strong> ${order.customerName}</p>` : ""}
                        ${order.address ? `<p><strong class="text-slate-700">Address:</strong> ${order.address}</p>` : ""}
                        ${order.paymentMethod ? `<p><strong class="text-slate-700">Payment:</strong> ${order.paymentMethod}</p>` : ""}
                    </div>

                    <div class="sm:text-right space-y-0.5">
                        <p>Subtotal: <span class="text-slate-800 font-medium">$${Number(order.subtotal || order.total || 0).toFixed(2)}</span></p>
                        ${Number(order.discount || 0) > 0 ? `<p class="text-emerald-700">Discount (10%): -$${Number(order.discount).toFixed(2)}</p>` : ""}
                        <p class="text-sm font-bold text-slate-900 pt-0.5">Total: $${Number(order.total || 0).toFixed(2)}</p>
                    </div>
                </div>
            </div>
        </article>
    `;
}
// contorl page 
function renderOrdersPage() {
    if (!ordersList) return;

    const user = getCurrentUser();
    if (!user) {
        if (authLink && typeof window !== "undefined") {
            authLink.setAttribute("href", getLoginUrl(`${window.location.pathname}${window.location.search}`));
        }
        authRequired?.classList.remove("hidden");
        filterBar?.classList.add("hidden");
        filterBar?.classList.remove("flex");
        emptyState?.classList.add("hidden");
        ordersList.innerHTML = "";
        return;
    }

    authRequired?.classList.add("hidden");
    filterBar?.classList.remove("hidden");
    filterBar?.classList.add("flex");

    const isAdminView = user.role === "admin";
    if (ordersHeading) {
        ordersHeading.textContent = isAdminView ? "All Store Orders" : "My Orders";
    }

    const allOrders = getOrders();
    const scopedOrders = isAdminView
        ? allOrders
        : allOrders.filter((order) => order.username === user.username);

    const visibleOrders = activeStatusFilter === "All"  
        ? scopedOrders
        : scopedOrders.filter((order) => (order.status || "Processing") === activeStatusFilter);

    if (ordersSubtitle) {
        ordersSubtitle.textContent = `${visibleOrders.length} ${visibleOrders.length === 1 ? "order" : "orders"} shown`;
    }

    if (visibleOrders.length === 0) {
        emptyState?.classList.remove("hidden");
        ordersList.innerHTML = "";
        return;
    }

    emptyState?.classList.add("hidden");
    ordersList.innerHTML = visibleOrders.map((order) => createOrderCard(order, isAdminView)).join("");
}

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        activeStatusFilter = button.dataset.orderFilter || "All";

        filterButtons.forEach((btn) => {
            const isActive = btn === button;
            btn.classList.toggle("bg-slate-900", isActive);
            btn.classList.toggle("text-white", isActive);
            btn.classList.toggle("border-slate-900", isActive);
            btn.classList.toggle("bg-white", !isActive);
            btn.classList.toggle("text-slate-700", !isActive);
            btn.classList.toggle("border-slate-200", !isActive);
        });

        renderOrdersPage();
    });
});

ordersList?.addEventListener("change", (event) => {
    const select = event.target.closest("select[data-order-status]");
    if (!select) return;

    const orderId = select.dataset.orderStatus;
    const updated = updateOrderStatus(orderId, select.value);
    if (updated) {
        showAlert(`Order ${orderId} updated to ${updated.status}.`, "success", { title: "Order Updated" });
        renderOrdersPage();
    }
});

ordersList?.addEventListener("click", (event) => {
    const deleteBtn = event.target.closest("button[data-delete-order]");
    if (deleteBtn) {
        const orderId = deleteBtn.dataset.deleteOrder;
        if (deleteOrder(orderId)) {
            showAlert(`Order ${orderId} deleted.`, "info", { title: "Order Deleted" });
            renderOrdersPage();
        }
        return;
    }

    const cancelBtn = event.target.closest("button[data-cancel-order]");
    if (!cancelBtn) return;

    const orderId = cancelBtn.dataset.cancelOrder;
    const updated = updateOrderStatus(orderId, "Cancelled");
    if (updated) {
        showAlert(`Order ${orderId} has been cancelled and stock restored.`, "info", { title: "Order Cancelled" });
        renderOrdersPage();
    }
});

renderOrdersPage();
