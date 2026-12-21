/* ============================================
   CHURCH'S SURFBOARDS, Cart + Stripe Checkout
   ============================================ */
(function() {
  'use strict';

  let cart = [];
  let drawerOpen = false;
  let checkoutSelection = { mode: 'cart', items: [] };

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
    showToast(`${item.name} added to cart`);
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
    if (item.qty <= 0) {
      removeItem(id);
      return;
    }
    saveCart();
    updateUI();
  }

  function getTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  }

  function getCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function formatMoney(amount) {
    return '$' + Number(amount || 0).toLocaleString();
  }

  function showToast(message) {
    const toast = document.getElementById('cart-toast');
    if (!toast) return;
    const text = toast.querySelector('.cart-toast__text');
    if (text) text.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove('is-visible'), 2800);
  }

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

  function openDrawer() {
    drawerOpen = true;
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (drawer) drawer.classList.add('is-open');
    if (overlay) overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    renderDrawer();
  }

  function closeDrawer() {
    drawerOpen = false;
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (drawer) drawer.classList.remove('is-open');
    if (overlay) overlay.classList.remove('is-open');
    if (!document.getElementById('checkout-modal')?.hidden) return;
    document.body.style.overflow = '';
  }

  function openCheckoutModal(selection) {
    checkoutSelection = selection;
    const modal = document.getElementById('checkout-modal');
    if (!modal) return;
    const title = modal.querySelector('[data-checkout-title]');
    const dims = modal.querySelector('[data-checkout-dims]');
    const total = modal.querySelector('[data-checkout-total]');
    const status = modal.querySelector('[data-checkout-status]');
    const deliveryOptions = modal.querySelectorAll('[data-delivery-option]');

    const items = selection.items || [];
    const first = items[0] || {};
    const count = items.reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
    const amount = items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);

    if (title) title.textContent = selection.mode === 'single' ? first.name : `${count} board${count === 1 ? '' : 's'}`;
    if (dims) dims.textContent = selection.mode === 'single'
      ? `${first.dims || 'Stock board'} • ${formatMoney(first.price)}`
      : `${count} item${count === 1 ? '' : 's'} • ${formatMoney(amount)}`;
    if (total) total.textContent = formatMoney(amount);
    if (status) status.textContent = 'Choose pickup or shipping, then continue to secure Stripe checkout.';

    deliveryOptions.forEach(option => option.classList.toggle('is-active', option.dataset.deliveryOption === 'pickup'));
    modal.querySelector('input[name="delivery-method"][value="pickup"]').checked = true;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeCheckoutModal() {
    const modal = document.getElementById('checkout-modal');
    if (!modal) return;
    modal.hidden = true;
    const status = modal.querySelector('[data-checkout-status]');
    const button = modal.querySelector('[data-checkout-submit]');
    if (status) status.textContent = 'Choose pickup or shipping, then continue to secure Stripe checkout.';
    if (button) {
      button.disabled = false;
      button.textContent = 'Continue to Stripe';
      button.style.opacity = '1';
    }
    if (!drawerOpen) document.body.style.overflow = '';
  }

  async function startStripeCheckout() {
    const modal = document.getElementById('checkout-modal');
    if (!modal) return;
    const status = modal.querySelector('[data-checkout-status]');
    const button = modal.querySelector('[data-checkout-submit]');
    const delivery = modal.querySelector('input[name="delivery-method"]:checked')?.value || 'pickup';

    if (!checkoutSelection.items?.length) {
      if (status) status.textContent = 'No boards selected for checkout.';
      return;
    }

    if (button) {
      button.disabled = true;
      button.textContent = 'Redirecting...';
      button.style.opacity = '0.7';
    }
    if (status) status.textContent = delivery === 'shipping'
      ? 'Preparing shipping checkout...'
      : 'Preparing pickup checkout...';

    try {
      const resp = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: checkoutSelection.items,
          deliveryMethod: delivery,
          siteUrl: window.location.origin
        })
      });
      const data = await resp.json();
      if (!resp.ok || !data?.url) {
        throw new Error(data?.error || 'Could not start Stripe checkout.');
      }
      window.location.href = data.url;
    } catch (err) {
      if (status) status.textContent = err.message || 'Could not start Stripe checkout.';
      if (button) {
        button.disabled = false;
        button.textContent = 'Continue to Stripe';
        button.style.opacity = '1';
      }
    }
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
          <p class="cart-item__price">${formatMoney(item.price)}</p>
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

    if (totalEl) totalEl.textContent = formatMoney(getTotal());
  }

  function getBoardDataFromCard(trigger) {
    const card = trigger.closest('[data-board-id]');
    if (!card) return null;
    return {
      id: card.dataset.boardId,
      name: card.dataset.boardName,
      dims: card.dataset.boardDims,
      price: parseInt(card.dataset.boardPrice, 10),
      qty: 1
    };
  }

  function handleCheckoutParams() {
    const params = new URLSearchParams(window.location.search);
    const state = params.get('checkout');
    if (!state) return;

    if (state === 'success') {
      cart = [];
      saveCart();
      updateUI();
      showToast('Stripe checkout complete. We will follow up shortly.');
    } else if (state === 'cancelled') {
      showToast('Checkout canceled. Your boards are still here.');
    }

    params.delete('checkout');
    const clean = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}${window.location.hash || ''}`;
    window.history.replaceState({}, '', clean);
  }

  function initMarkup() {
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
              Checkout with Stripe
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </button>
            <p style="text-align:center;font-size:0.75rem;color:var(--gray-400);margin-top:0.75rem;font-weight:600;">Choose pickup or shipping in checkout</p>
          </div>
        </div>
        <div id="checkout-modal" class="checkout-modal" hidden>
          <div class="checkout-modal__panel">
            <div class="checkout-modal__header">
              <div>
                <div class="checkout-modal__title">Stripe checkout</div>
                <div class="checkout-modal__meta">Fast, secure payment for stock boards and model orders.</div>
              </div>
              <button type="button" class="checkout-modal__close" aria-label="Close checkout" data-checkout-close>×</button>
            </div>
            <div class="checkout-modal__summary">
              <span class="checkout-modal__label">Board selection</span>
              <div data-checkout-title style="font-family:var(--font-display);font-size:1.4rem;font-weight:900;color:var(--black);"></div>
              <div data-checkout-dims class="checkout-modal__meta" style="margin-top:0.35rem;"></div>
              <div style="display:flex;justify-content:space-between;gap:1rem;align-items:center;margin-top:0.85rem;">
                <span class="checkout-modal__label" style="margin:0;">Subtotal</span>
                <strong data-checkout-total style="font-family:var(--font-display);font-size:1.35rem;color:var(--black);"></strong>
              </div>
            </div>
            <span class="checkout-modal__label">Delivery method</span>
            <div class="checkout-modal__option-grid">
              <label class="checkout-modal__option is-active" data-delivery-option="pickup">
                <input type="radio" name="delivery-method" value="pickup" checked hidden>
                <div class="checkout-modal__option-title">Pickup</div>
                <div class="checkout-modal__option-copy">No shipping charge. We’ll coordinate pickup after payment.</div>
              </label>
              <label class="checkout-modal__option" data-delivery-option="shipping">
                <input type="radio" name="delivery-method" value="shipping" hidden>
                <div class="checkout-modal__option-title">Shipping</div>
                <div class="checkout-modal__option-copy">Shipping is added in Stripe checkout. U.S. address required.</div>
              </label>
            </div>
            <div data-checkout-status class="checkout-modal__status">Choose pickup or shipping, then continue to secure Stripe checkout.</div>
            <div class="checkout-modal__actions">
              <button type="button" class="btn btn--outline" data-checkout-close>Cancel</button>
              <button type="button" class="btn btn--primary" data-checkout-submit>Continue to Stripe</button>
            </div>
          </div>
        </div>
        <div id="cart-toast" class="cart-toast">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" style="width:18px;height:18px;color:#1A8A3A;flex-shrink:0;"><path d="M20 6L9 17l-5-5"/></svg>
          <span class="cart-toast__text"></span>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', drawerHTML);
    }

    document.querySelectorAll('.nav__cart').forEach(cartLink => {
      if (!cartLink.querySelector('.cart-badge')) {
        const badge = document.createElement('span');
        badge.className = 'cart-badge';
        badge.style.display = 'none';
        cartLink.appendChild(badge);
      }
    });
  }

  function initEvents() {
    document.querySelectorAll('.nav__cart').forEach(el => {
      el.addEventListener('click', e => { e.preventDefault(); openDrawer(); });
    });

    document.addEventListener('click', e => {
      if (e.target.id === 'cart-close' || e.target.closest('#cart-close')) closeDrawer();
      if (e.target.id === 'cart-overlay') closeDrawer();
      if (e.target.id === 'checkout-modal') closeCheckoutModal();
      if (e.target.closest('[data-checkout-close]')) closeCheckoutModal();
    });

    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      if (action === 'plus') updateQty(id, 1);
      if (action === 'minus') updateQty(id, -1);
      if (action === 'remove') removeItem(id);
    });

    document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = getBoardDataFromCard(btn);
        if (!item) return;
        addItem(item);
      });
    });

    document.querySelectorAll('[data-buy-now]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = getBoardDataFromCard(btn);
        if (!item) return;
        openCheckoutModal({ mode: 'single', items: [item] });
      });
    });

    document.addEventListener('click', e => {
      if (e.target.closest('.cart-checkout-btn')) {
        if (!cart.length) return;
        openCheckoutModal({ mode: 'cart', items: cart.map(item => ({ ...item })) });
      }
    });

    document.querySelectorAll('[data-delivery-option]').forEach(option => {
      option.addEventListener('click', () => {
        document.querySelectorAll('[data-delivery-option]').forEach(el => el.classList.remove('is-active'));
        option.classList.add('is-active');
        const input = option.querySelector('input[name="delivery-method"]');
        if (input) input.checked = true;
      });
    });

    document.querySelector('[data-checkout-submit]')?.addEventListener('click', startStripeCheckout);

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (!document.getElementById('checkout-modal')?.hidden) {
          closeCheckoutModal();
          return;
        }
        if (drawerOpen) closeDrawer();
      }
    });
  }

  function init() {
    loadCart();
    initMarkup();
    updateUI();
    initEvents();
    handleCheckoutParams();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
