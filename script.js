// =============================================
// script.js — LumiMarket (Site Público)
// =============================================

import { db } from "./firebase.js";
import {
  collection,
  getDocs,
  query,
  where,
  Timestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// ─── State ────────────────────────────────────
let allProducts = [];
let allOffers = [];

// ─── Init ─────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  initMobileMenu();
  initSmoothScroll();
  initFAQ();
  await loadData();
  initCounters();
});

// ─── Load Products & Offers from Firestore ────
async function loadData() {
  const productsSection = document.getElementById("products-grid");
  showSkeleton(productsSection, 6);

  try {
    const [products, offers] = await Promise.all([
      fetchActiveProducts(),
      fetchActiveOffers()
    ]);

    allProducts = products;
    allOffers = offers;

    renderProducts(productsSection, products, offers);
    updateStats(products, offers);
  } catch (err) {
    console.error("Erro ao carregar dados:", err);
    productsSection.innerHTML = `
      <div class="error-state">
        <div class="error-icon">⚠️</div>
        <h3>Não foi possível carregar os produtos</h3>
        <p>Verifique sua conexão ou tente novamente mais tarde.</p>
        <button onclick="location.reload()" class="btn-primary">Tentar novamente</button>
      </div>`;
  }
}

async function fetchActiveProducts() {
  const q = query(collection(db, "products"), where("active", "==", true));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

async function fetchActiveOffers() {
  const now = Timestamp.now();
  const q = query(collection(db, "offers"), where("active", "==", true));
  const snap = await getDocs(q);
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(o => {
      const start = o.startDate?.toDate?.() || new Date(0);
      const end = o.endDate?.toDate?.() || new Date(0);
      const today = now.toDate();
      return today >= start && today <= end;
    });
}

// ─── Find offer for a product ─────────────────
function getOfferForProduct(productId, offers) {
  return offers.find(o => o.productId === productId) || null;
}

function applyDiscount(price, discountPercent) {
  return price - (price * discountPercent / 100);
}

// ─── Render Products ──────────────────────────
function renderProducts(container, products, offers) {
  if (!products.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📦</div>
        <h3>Nenhum produto disponível</h3>
        <p>Novidades em breve!</p>
      </div>`;
    return;
  }

  container.innerHTML = "";
  products.forEach((product, i) => {
    const offer = getOfferForProduct(product.id, offers);
    const card = buildProductCard(product, offer, i);
    container.appendChild(card);
  });
}

function buildProductCard(product, offer, index) {
  const card = document.createElement("div");
  card.className = "product-card";
  card.style.animationDelay = `${index * 0.08}s`;

  const hasOffer = !!offer;
  const finalPrice = hasOffer
    ? applyDiscount(product.price, offer.discountPercent)
    : product.price;

  const priceHTML = hasOffer
    ? `<div class="price-block">
        <span class="price-old">R$ ${formatPrice(product.price)}</span>
        <span class="price-new">R$ ${formatPrice(finalPrice)}</span>
        <span class="price-save">Economize ${offer.discountPercent}%</span>
      </div>`
    : `<div class="price-block">
        <span class="price-current">R$ ${formatPrice(product.price)}</span>
      </div>`;

  const badgeHTML = hasOffer
    ? `<div class="badge-promo">
        <span class="badge-icon">🔥</span>
        PROMOÇÃO
      </div>`
    : "";

  const offerTextHTML = hasOffer
    ? `<p class="offer-urgency">⏳ Oferta válida por tempo limitado</p>`
    : "";

  card.innerHTML = `
    ${badgeHTML}
    <div class="card-image-wrap">
      <img
        src="${product.imageUrl || 'https://placehold.co/400x280/1a1a2e/e0e0ff?text=LumiMarket'}"
        alt="${escapeHtml(product.name)}"
        class="card-image"
        loading="lazy"
        onerror="this.src='https://placehold.co/400x280/1a1a2e/e0e0ff?text=Sem+Imagem'"
      />
    </div>
    <div class="card-body">
      <h3 class="card-title">${escapeHtml(product.name)}</h3>
      <p class="card-description">${escapeHtml(product.description || "")}</p>
      ${priceHTML}
      ${offerTextHTML}
      <a
        href="${product.kiwifyCheckoutUrl || '#'}"
        class="btn-buy"
        target="_blank"
        rel="noopener noreferrer"
        onclick="trackClick('${product.id}')"
      >
        Comprar Agora
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
      </a>
    </div>`;

  return card;
}

// ─── Stats update ─────────────────────────────
function updateStats(products, offers) {
  const el = id => document.getElementById(id);
  if (el("stat-products")) el("stat-products").textContent = products.length;
  if (el("stat-offers")) el("stat-offers").textContent = offers.length;
}

// ─── Skeleton ─────────────────────────────────
function showSkeleton(container, count) {
  container.innerHTML = Array.from({ length: count }, () => `
    <div class="product-card skeleton-card">
      <div class="skeleton skeleton-img"></div>
      <div class="card-body">
        <div class="skeleton skeleton-text wide"></div>
        <div class="skeleton skeleton-text medium"></div>
        <div class="skeleton skeleton-text narrow"></div>
        <div class="skeleton skeleton-btn"></div>
      </div>
    </div>`).join("");
}

// ─── Mobile Menu ──────────────────────────────
function initMobileMenu() {
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  if (!toggle || !menu) return;

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", isOpen);
    toggle.innerHTML = isOpen
      ? `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`;
  });

  menu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", false);
    });
  });
}

// ─── Smooth Scroll ────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", e => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

// ─── FAQ Accordion ────────────────────────────
function initFAQ() {
  document.querySelectorAll(".faq-item").forEach(item => {
    const question = item.querySelector(".faq-question");
    question?.addEventListener("click", () => {
      const isOpen = item.classList.toggle("open");
      question.setAttribute("aria-expanded", isOpen);
    });
  });
}

// ─── Counter animation ────────────────────────
function initCounters() {
  document.querySelectorAll("[data-count]").forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    animateCount(el, 0, target, 1200);
  });
}

function animateCount(el, start, end, duration) {
  const range = end - start;
  const startTime = performance.now();
  const step = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(start + range * eased).toLocaleString("pt-BR");
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ─── Track click (analytics placeholder) ──────
function trackClick(productId) {
  console.log(`[LumiMarket] Produto clicado: ${productId}`);
}

// ─── Helpers ──────────────────────────────────
function formatPrice(value) {
  return Number(value).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function escapeHtml(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
  return String(text || "").replace(/[&<>"']/g, m => map[m]);
}

// ─── Header scroll effect ─────────────────────
window.addEventListener("scroll", () => {
  const header = document.querySelector(".site-header");
  if (header) {
    header.classList.toggle("scrolled", window.scrollY > 50);
  }
}, { passive: true });
