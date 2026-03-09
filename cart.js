/* ============================================
   CHURCH'S SURFBOARDS — Cart System
   Add to cart, drawer, quantity, persistence
   ============================================ */
(function() {
  'use strict';

  // --- Cart State ---
  let cart = [];
  let drawerOpen = false;

  function loadCart() {
    try { cart = JSON.parse(sessionStorage.getItem('churchs_cart') || '[]'); } catch(e) { cart = []; }
  }

  function saveCart() {
    try { sessionStorage.setItem('churchs_cart', JSON.stringify(cart)); } catch(e) {}
  }

  function addItem(item) {
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...item, qty: 1 });
    }
    saveCart();
    updateUI();
    openDrawer();
    showAddedFeedback(item.name);
  }

  function removeItem(id) {
    cart = cart.filter(c => c.id !== id);
    saveCart();
    updateUI();
  }

  function updateQty(id, delta) {
    const item = cart.find(c => c.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) { removeItem(id); return; }
    saveCart();
    updateUI();
  }

  function getTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  }

  function getCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  // --- UI Updates ---
  function updateUI() {
    updateBadges();
    renderDrawer();
  }

  function updateBadges() {
    const count = getCount();
    document.querySelectorAll('.cart-badge').forEach(badge => {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  function showAddedFeedback(name) {
    const toast = document.getElementById('cart-toast');
    if (!toast) return;
    toast.querySelector('.cart-toast__text').textContent = `${name} added to cart`;
    toast.classList.add('is-visible');
    setTimeout(() => toast.classList.remove('is-visible'), 2500);
  }

  // --- Drawer ---
  function openDrawer() {
    drawerOpen = true;
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (drawer) { drawer.classList.add('is-open'); }
    if (overlay) { overlay.classList.add('is-open'); }
    document.body.style.overflow = 'hidden';
    renderDrawer();
  }

  function closeDrawer() {
    drawerOpen = false;
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (drawer) drawer.classList.remove('is-open');
    if (overlay) overlay.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function renderDrawer() {
    const list = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    const emptyEl = document.getElementById('cart-empty');
    const footerEl = document.getElementById('cart-drawer-footer');
    if (!list) return;

    if (cart.length === 0) {
      list.innerHTML = '';
      if (emptyEl) emptyEl.style.display = 'block';
      if (footerEl) footerEl.style.display = 'none';
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    if (footerEl) footerEl.style.display = 'block';

    list.innerHTML = cart.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item__image">
          <div class="img-placeholder img-placeholder--board" style="width:70px;height:90px;border-radius:6px;"><span class="img-placeholder__label" style="font-size:0.5rem;">Board</span></div>
        </div>
        <div class="cart-item__info">
          <p class="cart-item__name">${item.name}</p>
          <p class="cart-item__dims">${item.dims}</p>
          <p class="cart-item__price">$${item.price.toLocaleString()}</p>
        </div>
        <div class="cart-item__actions">
          <div class="cart-item__qty">
            <button class="cart-qty-btn" data-action="minus" data-id="${item.id}" aria-label="Decrease">−</button>
            <span>${item.qty}</span>
            <button class="cart-qty-btn" data-action="plus" data-id="${item.id}" aria-label="Increase">+</button>
          </div>
          <button class="cart-item__remove" data-action="remove" data-id="${item.id}" aria-label="Remove">Remove</button>
        </div>
      </div>
    `).join('');

    if (totalEl) totalEl.textContent = '$' + getTotal().toLocaleString();
  }

  // --- Init ---
  function init() {
    loadCart();

    // Inject cart drawer HTML if not present
    if (!document.getElementById('cart-drawer')) {
      const drawerHTML = `
        <div id="cart-overlay" class="cart-overlay"></div>
        <div id="cart-drawer" class="cart-drawer">
          <div class="cart-drawer__header">
            <h3 class="cart-drawer__title">Your Cart</h3>
            <button id="cart-close" class="cart-drawer__close" aria-label="Close cart">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <div id="cart-items" class="cart-drawer__items"></div>
          <div id="cart-empty" class="cart-drawer__empty">
            <p>Your cart is empty.</p>
            <a href="./stock.html" class="btn btn--outline" style="margin-top:1rem;font-size:0.75rem;">Browse Stock Boards</a>
          </div>
          <div id="cart-drawer-footer" class="cart-drawer__footer" style="display:none;">
            <div class="cart-drawer__total">
              <span>Total</span>
              <span id="cart-total">$0</span>
            </div>
            <button class="btn btn--primary cart-checkout-btn" style="width:100%;justify-content:center;margin-top:0.75rem;">
              Checkout
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </button>
            <p style="text-align:center;font-size:0.75rem;color:var(--gray-400);margin-top:0.75rem;font-weight:600;">Shipping calculated at checkout</p>
          </div>
        </div>
        <div id="cart-toast" class="cart-toast">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" style="width:18px;height:18px;color:#1A8A3A;flex-shrink:0;"><path d="M20 6L9 17l-5-5"/></svg>
          <span class="cart-toast__text"></span>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', drawerHTML);
    }

    // Inject badges into nav cart icons
    document.querySelectorAll('.nav__cart').forEach(cartLink => {
      if (!cartLink.querySelector('.cart-badge')) {
        const badge = document.createElement('span');
        badge.className = 'cart-badge';
        badge.style.display = 'none';
        cartLink.appendChild(badge);
      }
    });

    updateUI();

    // --- Event Listeners ---

    // Cart icon opens drawer
    document.querySelectorAll('.nav__cart').forEach(el => {
      el.addEventListener('click', e => { e.preventDefault(); openDrawer(); });
    });

    // Close drawer
    document.addEventListener('click', e => {
      if (e.target.id === 'cart-close' || e.target.closest('#cart-close')) closeDrawer();
      if (e.target.id === 'cart-overlay') closeDrawer();
    });

    // Drawer item actions (qty, remove)
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      if (action === 'plus') updateQty(id, 1);
      if (action === 'minus') updateQty(id, -1);
      if (action === 'remove') removeItem(id);
    });

    // Add to cart buttons on stock page
    document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.board-card');
        if (!card) return;
        addItem({
          id: card.dataset.boardId,
          name: card.dataset.boardName,
          dims: card.dataset.boardDims,
          price: parseInt(card.dataset.boardPrice)
        });
      });
    });

    // Checkout button
    document.addEventListener('click', e => {
      if (e.target.closest('.cart-checkout-btn')) {
        window.location.href = './checkout.html';
      }
    });

    // Escape key closes drawer
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && drawerOpen) closeDrawer();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
