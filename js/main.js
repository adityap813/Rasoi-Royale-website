/* =========================================================
   Rasoi Royale — interactions
   Menu filters, cart & checkout, reviews, reservations,
   scroll animations, modals and toasts.
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  const ITEMS = Object.fromEntries(MENU_ITEMS.map(i => [i.id, i]));
  const CAT_LABEL = Object.fromEntries(MENU_CATEGORIES.map(c => [c.id, c.label]));
  const todayStr = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

  document.documentElement.classList.remove('no-js');

  /* ---------- Preloader ---------- */
  const preloader = $('#preloader');
  const hidePreloader = () => preloader && preloader.classList.add('hide');
  window.addEventListener('load', () => setTimeout(hidePreloader, 500));
  setTimeout(hidePreloader, 2500);

  /* ---------- Toasts ---------- */
  function toast(html, icon = 'fa-circle-check') {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<i class="fa-solid ${icon}"></i><span>${html}</span>`;
    $('#toastWrap').appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 2600);
  }

  /* ---------- Illustrations & decoration ---------- */
  $('#heroThali').innerHTML = DishArt.render({ type: 'thali' }, 'hero-thali');
  $('#aboutDish').innerHTML = DishArt.render(ITEMS['hyd-biryani'].art, 'hyd-biryani');

  const marqueeNames = ['Butter Chicken', 'Dum Biryani', 'Paneer Tikka', 'Masala Dosa', 'Dal Makhani', 'Gulab Jamun', 'Mango Lassi', 'Rogan Josh'];
  const marqueeSet = `<span>${marqueeNames.map(n => `${n} <i class="fa-solid fa-star-of-life"></i>`).join(' ')}</span>`;
  $('#marqueeTrack').innerHTML = marqueeSet + marqueeSet;

  const particles = $('#particles');
  for (let i = 0; i < 22; i++) {
    const s = document.createElement('span'), size = 2 + Math.random() * 5;
    s.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;background:${Math.random() > .5 ? '#f0a036' : '#d6a54f'};animation-duration:${9 + Math.random() * 10}s;animation-delay:${-Math.random() * 16}s`;
    particles.appendChild(s);
  }

  /* ---------- Header, nav & scrolling ---------- */
  const header = $('#header'), toTop = $('#toTop');
  const hamburger = $('#hamburger'), navLinks = $('#navLinks');

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 700);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  function closeNav() {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }
  hamburger.addEventListener('click', e => {
    e.stopPropagation();
    const open = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', e => {
    if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && !hamburger.contains(e.target)) closeNav();
  });

  // Smooth in-page links (and placeholder social links)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!id) {
      e.preventDefault();
      if (a.hasAttribute('data-social')) toast('Add your social media links here', 'fa-share-nodes');
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    closeNav();
    if (a.closest('.cart-drawer')) closeCart();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Highlight the nav link of the section in view
  const navSpy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      $$('.nav-link').forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => navSpy.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('visible'); obs.unobserve(en.target); }
    });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  const observeReveal = (root = document) => {
    $$('[data-delay]', root).forEach(el => { el.style.transitionDelay = el.dataset.delay + 'ms'; });
    $$('.reveal, .reveal-left, .reveal-right, .reveal-zoom', root).forEach(el => revealObs.observe(el));
  };

  /* ---------- Counters ---------- */
  function animateCount(el) {
    const target = parseFloat(el.dataset.target), dec = +(el.dataset.decimals || 0), suffix = el.dataset.suffix || '';
    const start = performance.now(), dur = 1800;
    const step = now => {
      const p = Math.min((now - start) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * e).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const countObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => { if (en.isIntersecting) { setTimeout(() => animateCount(en.target), 900); obs.unobserve(en.target); } });
  }, { threshold: .6 });
  $$('.counter').forEach(c => countObs.observe(c));

  /* =========================================================
     CART
     ========================================================= */
  let cart = store.get('rr-cart', {});
  Object.keys(cart).forEach(id => { if (!ITEMS[id] || !(cart[id] > 0)) delete cart[id]; });
  let coupon = null;

  const drawer = $('#cartDrawer'), overlay = $('#overlay');
  const cartItemsEl = $('#cartItems'), cartFoot = $('#cartFoot'), couponMsg = $('#couponMsg');

  const saveCart = () => store.set('rr-cart', cart);
  const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);

  function totals() {
    const sub = Object.entries(cart).reduce((s, [id, q]) => s + ITEMS[id].price * q, 0);
    const disc = coupon === 'ROYAL20' && sub >= 999 ? Math.round(sub * .2) : 0;
    const gst = Math.round((sub - disc) * .05);
    return { sub, disc, gst, total: sub - disc + gst };
  }

  function cardActions(id) {
    const q = cart[id] || 0;
    return q
      ? `<div class="qty" data-id="${id}"><button data-act="dec" aria-label="Remove one ${esc(ITEMS[id].name)}"><i class="fa-solid fa-minus"></i></button><span>${q}</span><button data-act="inc" aria-label="Add one more ${esc(ITEMS[id].name)}"><i class="fa-solid fa-plus"></i></button></div>`
      : `<button class="add-btn" data-act="add" data-id="${id}"><i class="fa-solid fa-plus"></i> Add</button>`;
  }

  function updateCouponMsg() {
    const t = totals();
    couponMsg.className = 'coupon-msg';
    if (coupon !== 'ROYAL20') { couponMsg.textContent = ''; return; }
    if (t.disc) { couponMsg.classList.add('ok'); couponMsg.innerHTML = '<i class="fa-solid fa-circle-check"></i> ROYAL20 applied — you save ' + fmt(t.disc); }
    else { couponMsg.classList.add('err'); couponMsg.textContent = `Add ${fmt(999 - t.sub)} more to unlock 20% off with ROYAL20`; }
  }

  function renderCart() {
    const ids = Object.keys(cart);
    if (!ids.length) {
      cartItemsEl.innerHTML = `<div class="cart-empty"><div class="empty-icon"><i class="fa-solid fa-bowl-food"></i></div><h4>Your plate is empty</h4><p>Add a few delicacies from our menu to get started.</p><a href="#menu" class="btn btn-primary btn-sm">Browse Menu <i class="fa-solid fa-arrow-right"></i></a></div>`;
      cartFoot.hidden = true;
      return;
    }
    cartFoot.hidden = false;
    cartItemsEl.innerHTML = ids.map(id => {
      const it = ITEMS[id];
      return `<div class="cart-item"><div class="ci-art">${DishArt.render(it.art, it.id)}</div><div><div class="ci-name">${esc(it.name)}</div><div class="ci-price">${fmt(it.price)} each</div></div><div class="ci-right"><span class="ci-total">${fmt(it.price * cart[id])}</span>${cardActions(id)}</div></div>`;
    }).join('');
    const t = totals();
    $('#cartTotals').innerHTML =
      `<div><span>Subtotal (${cartCount()} ${cartCount() === 1 ? 'item' : 'items'})</span><span>${fmt(t.sub)}</span></div>` +
      (t.disc ? `<div class="discount"><span>Discount (ROYAL20)</span><span>− ${fmt(t.disc)}</span></div>` : '') +
      `<div><span>GST (5%)</span><span>${fmt(t.gst)}</span></div>` +
      `<div class="grand"><span>Total</span><span>${fmt(t.total)}</span></div>`;
    updateCouponMsg();
  }

  function updateCartUI() {
    const countEl = $('#cartCount');
    countEl.textContent = cartCount();
    countEl.classList.remove('bump'); void countEl.offsetWidth; countEl.classList.add('bump');
    $$('.action[data-id]').forEach(a => { a.innerHTML = cardActions(a.dataset.id); });
    renderCart();
  }

  function flyToCart(el) {
    if (!el || !el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect(), c = $('#cartBtn').getBoundingClientRect();
    if (!r.width) return;
    const sx = r.left + r.width / 2, sy = r.top + r.height / 2;
    const dot = document.createElement('div');
    dot.className = 'fly-dot';
    dot.style.left = sx + 'px'; dot.style.top = sy + 'px';
    document.body.appendChild(dot);
    void dot.offsetWidth;
    dot.style.transform = `translate(${c.left + c.width / 2 - sx}px, ${c.top + c.height / 2 - sy}px) scale(.4)`;
    dot.style.opacity = '.4';
    setTimeout(() => dot.remove(), 800);
  }

  function addToCart(id, srcEl) {
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
    flyToCart(srcEl);
    updateCartUI();
    if (cart[id] === 1) toast(`<b>${esc(ITEMS[id].name)}</b> added to your order`);
  }
  function changeQty(id, d) {
    cart[id] = (cart[id] || 0) + d;
    if (cart[id] <= 0) delete cart[id];
    saveCart();
    updateCartUI();
  }

  function openCart() {
    closeNav();
    drawer.classList.add('open'); overlay.classList.add('show');
    drawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('no-scroll');
    setTimeout(() => $('#cartClose').focus({ preventScroll: true }), 300);
  }
  function closeCart() {
    drawer.classList.remove('open'); overlay.classList.remove('show');
    drawer.setAttribute('aria-hidden', 'true');
    if (!modal.classList.contains('show')) document.body.classList.remove('no-scroll');
  }
  $('#cartBtn').addEventListener('click', openCart);
  $('#cartClose').addEventListener('click', closeCart);
  overlay.addEventListener('click', closeCart);

  $('#couponBtn').addEventListener('click', () => {
    const code = $('#couponInput').value.trim().toUpperCase();
    if (!code) return;
    if (code === 'ROYAL20') { coupon = code; renderCart(); }
    else { coupon = null; renderCart(); couponMsg.className = 'coupon-msg err'; couponMsg.textContent = `"${code}" is not a valid code. Try ROYAL20.`; }
  });
  $('#couponInput').addEventListener('keydown', e => { if (e.key === 'Enter') $('#couponBtn').click(); });

  // One click handler for every add / + / − / quick-view button on the page
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const holder = btn.dataset.id ? btn : btn.closest('[data-id]');
    const id = holder && holder.dataset.id;
    if (!id || !ITEMS[id]) return;
    const act = btn.dataset.act;
    if (act === 'add' || act === 'inc') addToCart(id, btn);
    else if (act === 'dec') changeQty(id, -1);
    else if (act === 'view') openQuickView(id);
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.dish-art[data-act="view"]')) {
      e.preventDefault(); openQuickView(e.target.dataset.id);
    }
  });

  /* =========================================================
     MODAL
     ========================================================= */
  const modal = $('#modal'), modalBody = $('#modalBody'), modalBox = $('.modal-box', modal);
  let lastFocus = null;
  function openModal(html, size = '') {
    lastFocus = document.activeElement;
    modalBody.innerHTML = html;
    modalBody.scrollTop = 0;
    modalBox.className = 'modal-box ' + size;
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    setTimeout(() => modalBox.focus({ preventScroll: true }), 50);
  }
  function closeModal() {
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    if (!drawer.classList.contains('open')) document.body.classList.remove('no-scroll');
    if (lastFocus && lastFocus.focus && document.body.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  $$('[data-close-modal]', modal).forEach(b => b.addEventListener('click', closeModal));
  modalBody.addEventListener('click', e => { if (e.target.closest('[data-done]')) closeModal(); });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (modal.classList.contains('show')) closeModal();
    else if (drawer.classList.contains('open')) closeCart();
    else closeNav();
  });

  /* ---------- Form validation ---------- */
  const RULES = {
    name: v => v.trim().length >= 2 || 'Please enter your full name',
    phone: v => /^(\+?91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')) || 'Enter a valid 10-digit mobile number',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Enter a valid email address',
    required: v => v.trim() !== '' || 'Please choose an option',
    date: v => (!v ? 'Please choose a date' : v >= todayStr() || 'Date cannot be in the past'),
    rating: v => +v >= 1 || 'Please select a star rating',
    review: v => v.trim().length >= 10 || 'Please write at least 10 characters',
    address: v => v.trim().length >= 8 || 'Please enter your full delivery address'
  };
  function validate(form) {
    let first = null;
    $$('[data-rule]', form).forEach(inp => {
      const field = inp.closest('.field');
      if (!field || field.hidden) return;
      const msg = inp.dataset.rule.split(' ').map(r => RULES[r](inp.value)).find(r => r !== true);
      field.classList.toggle('invalid', !!msg);
      const m = $('.error-msg', field);
      if (m) m.textContent = msg || '';
      if (msg && !first) first = inp;
    });
    if (first) {
      if (first.type !== 'hidden') first.focus({ preventScroll: true });
      first.closest('.field').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return !first;
  }
  document.addEventListener('input', e => { const f = e.target.closest && e.target.closest('.field.invalid'); if (f) f.classList.remove('invalid'); });
  document.addEventListener('change', e => { const f = e.target.closest && e.target.closest('.field.invalid'); if (f) f.classList.remove('invalid'); });

  const field = (id, label, icon, input, full = false) =>
    `<div class="field${full ? ' full' : ''}"><label for="${id}">${label}</label><div class="input-wrap${input.startsWith('<textarea') ? ' textarea' : ''}"><i class="${icon}"></i>${input}</div><span class="error-msg"></span></div>`;
  const refId = prefix => prefix + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  const successHTML = (title, sub, idLabel, rows, note) => `
    <div class="success">
      <div class="success-icon"><i class="fa-solid fa-check"></i></div>
      <h3>${title}</h3><p>${sub}</p>
      <div class="booking-id">${idLabel}</div>
      <div class="summary-list">${rows.map(([k, v]) => `<div><span>${k}</span><strong>${esc(v)}</strong></div>`).join('')}</div>
      <p class="demo-flag"><i class="fa-solid fa-circle-info"></i> ${note}</p>
      <button class="btn btn-primary btn-block" data-done>Done</button>
    </div>`;

  /* ---------- Quick view ---------- */
  function spiceHTML(n) {
    if (!n) return '<span class="mild">Mild</span>';
    return [1, 2, 3].map(i => `<i class="fa-solid fa-pepper-hot${i <= n ? '' : ' off'}"></i>`).join('');
  }
  function openQuickView(id) {
    const i = ITEMS[id];
    openModal(`
      <div class="qv">
        <div class="qv-art">${DishArt.render(i.art, i.id)}</div>
        <div>
          <span class="qv-cat">${CAT_LABEL[i.cat]}</span>
          <h3>${esc(i.name)}</h3>
          <div class="qv-meta"><span class="diet ${i.veg ? 'veg' : 'nonveg'}"></span>${i.veg ? 'Vegetarian' : 'Non-vegetarian'} · <span class="spice" title="Spice level">${spiceHTML(i.spice)}</span></div>
          <p>${esc(i.desc)}</p>
          ${i.pairs ? `<p class="qv-pair"><i class="fa-solid fa-utensils"></i> Pairs well with <b>${esc(i.pairs)}</b></p>` : ''}
          <div class="qv-foot"><span class="price">${fmt(i.price)}</span><div class="action" data-id="${i.id}">${cardActions(i.id)}</div></div>
        </div>
      </div>`, 'wide');
  }

  /* =========================================================
     MENU
     ========================================================= */
  const state = { cat: 'all', q: '', veg: false };
  const tabsEl = $('#menuTabs'), grid = $('#menuGrid'), emptyEl = $('#menuEmpty');

  tabsEl.innerHTML = MENU_CATEGORIES.map(c => {
    const n = c.id === 'all' ? MENU_ITEMS.length : MENU_ITEMS.filter(i => i.cat === c.id).length;
    return `<button class="tab${c.id === 'all' ? ' active' : ''}" data-cat="${c.id}" role="tab" aria-selected="${c.id === 'all'}"><i class="fa-solid ${c.icon}"></i>${c.label}<span class="tab-count">${n}</span></button>`;
  }).join('');

  function renderMenu() {
    const q = state.q.trim().toLowerCase();
    const list = MENU_ITEMS.filter(i =>
      (state.cat === 'all' || i.cat === state.cat) &&
      (!state.veg || i.veg) &&
      (!q || (i.name + ' ' + i.desc + ' ' + CAT_LABEL[i.cat]).toLowerCase().includes(q)));
    grid.innerHTML = list.map((i, idx) => `
      <article class="dish-card" style="animation-delay:${Math.min(idx, 9) * 60}ms">
        <div class="dish-art" data-act="view" data-id="${i.id}" role="button" tabindex="0" aria-label="View details of ${esc(i.name)}">
          ${i.tag ? `<span class="dish-tag">${esc(i.tag)}</span>` : ''}
          ${DishArt.render(i.art, i.id)}
          <span class="quick"><i class="fa-regular fa-eye"></i> Quick view</span>
        </div>
        <div class="dish-body">
          <div class="dish-top">
            <h3 class="dish-name"><span class="diet ${i.veg ? 'veg' : 'nonveg'}" title="${i.veg ? 'Vegetarian' : 'Non-vegetarian'}"></span>${esc(i.name)}</h3>
            <span class="spice" title="Spice level">${spiceHTML(i.spice)}</span>
          </div>
          <p class="dish-desc">${esc(i.desc)}</p>
          <div class="dish-foot"><span class="price">${fmt(i.price)}</span><div class="action" data-id="${i.id}">${cardActions(i.id)}</div></div>
        </div>
      </article>`).join('');
    emptyEl.hidden = list.length > 0;
  }

  tabsEl.addEventListener('click', e => {
    const b = e.target.closest('.tab');
    if (!b) return;
    state.cat = b.dataset.cat;
    $$('.tab', tabsEl).forEach(t => { const on = t === b; t.classList.toggle('active', on); t.setAttribute('aria-selected', String(on)); });
    tabsEl.scrollTo({ left: b.offsetLeft - tabsEl.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
    renderMenu();
  });
  let searchTimer;
  $('#menuSearch').addEventListener('input', e => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.q = e.target.value; renderMenu(); }, 160);
  });
  $('#vegOnly').addEventListener('change', e => { state.veg = e.target.checked; renderMenu(); });

  /* ---------- Specials ---------- */
  $('#specialsGrid').innerHTML = SPECIALS.map((s, i) => {
    const it = ITEMS[s.id];
    return `<article class="special-card reveal" data-delay="${i * 150}">
      <div class="special-art">${DishArt.render(it.art, it.id)}</div>
      <span class="special-label">${esc(s.label)}</span>
      <h3>${esc(it.name)}</h3>
      <p>${esc(s.story)}</p>
      <div class="special-price"><strong>${fmt(it.price)}</strong>${s.was ? `<s>${fmt(s.was)}</s>` : ''}</div>
      <div class="action" data-id="${it.id}">${cardActions(it.id)}</div>
    </article>`;
  }).join('');

  /* ---------- Offer countdown (to midnight) ---------- */
  const pad = n => String(n).padStart(2, '0');
  function tick() {
    const now = new Date(), end = new Date(now);
    end.setHours(24, 0, 0, 0);
    const s = Math.max(0, Math.floor((end - now) / 1000));
    $('#cdH').textContent = pad(Math.floor(s / 3600));
    $('#cdM').textContent = pad(Math.floor(s % 3600 / 60));
    $('#cdS').textContent = pad(s % 60);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Checkout ---------- */
  $('#checkoutBtn').addEventListener('click', () => {
    if (!cartCount()) return;
    closeCart();
    const t = totals();
    openModal(`
      <h3 class="modal-title">Complete Your Order</h3>
      <p class="modal-sub">${cartCount()} ${cartCount() === 1 ? 'item' : 'items'} · ${fmt(t.total)} incl. GST</p>
      <form id="checkoutForm" novalidate>
        <div class="segmented">
          ${[['Delivery', 'fa-motorcycle'], ['Takeaway', 'fa-bag-shopping'], ['Dine-in', 'fa-chair']].map(([o, ic], i) =>
            `<label class="seg"><input type="radio" name="otype" value="${o}"${i === 0 ? ' checked' : ''}><span><i class="fa-solid ${ic}"></i>${o}</span></label>`).join('')}
        </div>
        <div class="form-grid">
          ${field('coName', 'Full name', 'fa-regular fa-user', '<input id="coName" type="text" placeholder="Your name" data-rule="name" autocomplete="name">')}
          ${field('coPhone', 'Mobile number', 'fa-solid fa-mobile-screen', '<input id="coPhone" type="tel" placeholder="98765 43210" data-rule="phone" autocomplete="tel">')}
          ${field('coAddress', 'Delivery address', 'fa-solid fa-location-dot', '<textarea id="coAddress" rows="2" placeholder="House no., street, area, city" data-rule="address" autocomplete="street-address"></textarea>', true)}
          ${field('coPay', 'Payment', 'fa-solid fa-wallet', '<select id="coPay"><option>Pay on delivery (Cash / UPI)</option><option>Card on delivery</option></select>', true)}
        </div>
        <button type="submit" class="btn btn-primary btn-block form-submit">Place Order · ${fmt(t.total)}</button>
      </form>`);
    const form = $('#checkoutForm');
    const addrField = $('#coAddress').closest('.field'), payField = $('#coPay').closest('.field');
    const paySel = $('#coPay');
    form.addEventListener('change', e => {
      if (e.target.name !== 'otype') return;
      const type = e.target.value;
      addrField.hidden = type !== 'Delivery';
      paySel.options[0].text = type === 'Delivery' ? 'Pay on delivery (Cash / UPI)' : 'Pay at the counter (Cash / UPI)';
      paySel.options[1].text = type === 'Delivery' ? 'Card on delivery' : 'Card at the counter';
      payField.hidden = false;
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validate(form)) return;
      const type = $('input[name="otype"]:checked', form).value;
      const tt = totals();
      const eta = type === 'Delivery' ? '35 – 45 minutes' : type === 'Takeaway' ? 'Ready in 20 minutes' : 'Served as soon as you are seated';
      const rows = [['Name', $('#coName').value.trim()], ['Order type', type], ['Items', `${cartCount()} ${cartCount() === 1 ? 'item' : 'items'}`], ['Total paid', fmt(tt.total)], [type === 'Delivery' ? 'Estimated delivery' : 'Timing', eta]];
      cart = {}; coupon = null; $('#couponInput').value = '';
      saveCart(); updateCartUI();
      openModal(successHTML('Order Placed!', 'Thank you! Our kitchen has started on your feast.', 'Order ID: ' + refId('RR'), rows, 'This is a demo website, so no real order was sent.'));
    });
  });

  /* =========================================================
     REVIEWS
     ========================================================= */
  let userReviews = store.get('rr-reviews', []);
  if (!Array.isArray(userReviews)) userReviews = [];
  const allReviews = () => [...userReviews, ...SAMPLE_REVIEWS];
  const AVATAR_COLORS = ['#7a1f1f', '#d9822b', '#2e8b4e', '#6b4c9a', '#b5562b', '#1f6f8b'];
  const avatarColor = name => AVATAR_COLORS[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AVATAR_COLORS.length];
  const initials = name => name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const starsHTML = v => [1, 2, 3, 4, 5].map(i =>
    v >= i ? '<i class="fa-solid fa-star"></i>' : v >= i - .5 ? '<i class="fa-solid fa-star-half-stroke"></i>' : '<i class="fa-regular fa-star"></i>').join('');
  function relDate(iso) {
    const d = new Date(iso + 'T12:00:00'), days = Math.round((Date.now() - d) / 864e5);
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return days + ' days ago';
    if (days < 35) { const w = Math.round(days / 7); return w + (w === 1 ? ' week ago' : ' weeks ago'); }
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  const track = $('#reviewsTrack'), dotsEl = $('#revDots');
  let currentPage = 0;

  function renderSummary() {
    const list = allReviews(), n = list.length;
    const avg = list.reduce((s, r) => s + r.rating, 0) / n;
    $('#ratingAvg').textContent = avg.toFixed(1);
    $('#ratingStars').innerHTML = starsHTML(Math.round(avg * 2) / 2);
    $('#ratingCount').textContent = `Based on ${n} reviews`;
    $('#ratingBars').innerHTML = [5, 4, 3, 2, 1].map(s => {
      const c = list.filter(r => r.rating === s).length;
      return `<div class="bar-row"><span>${s}<i class="fa-solid fa-star"></i></span><div class="bar"><span data-w="${n ? c / n * 100 : 0}"></span></div><span>${c}</span></div>`;
    }).join('');
    requestAnimationFrame(() => setTimeout(() => $$('#ratingBars .bar span').forEach(b => { b.style.width = b.dataset.w + '%'; }), 60));
  }

  function renderReviews(highlightFirst = false) {
    renderSummary();
    track.innerHTML = allReviews().map((r, i) => `
      <article class="review-card${highlightFirst && i === 0 ? ' new' : ''}">
        <i class="fa-solid fa-quote-right quote"></i>
        <div class="review-head">
          <div class="avatar" style="background:${avatarColor(r.name)}">${esc(initials(r.name))}</div>
          <div><h4>${esc(r.name)}</h4><small>${r.city ? esc(r.city) + ' · ' : ''}${relDate(r.date)}</small></div>
        </div>
        <div class="stars" aria-label="${r.rating} out of 5 stars">${starsHTML(r.rating)}</div>
        <p class="review-text">${esc(r.text)}</p>
        <div class="review-foot">
          ${r.dish ? `<span class="review-dish"><i class="fa-solid fa-utensils"></i> ${esc(r.dish)}</span>` : '<span></span>'}
          ${r.mine ? `<span class="new-badge">Your review</span><button class="rev-del" data-del="${i}"><i class="fa-regular fa-trash-can"></i> Remove</button>` : ''}
        </div>
      </article>`).join('');
    buildDots();
  }

  const perView = () => {
    const c = track.firstElementChild;
    return c ? Math.max(1, Math.round(track.clientWidth / (c.offsetWidth + 24))) : 1;
  };
  const pageCount = () => Math.max(1, Math.ceil(track.children.length / perView()));
  function buildDots() {
    const n = pageCount();
    dotsEl.innerHTML = Array.from({ length: n }, (_, i) => `<button class="dot${i === currentPage ? ' active' : ''}" data-page="${i}" aria-label="Go to reviews page ${i + 1}"></button>`).join('');
  }
  function setActiveDot(p) {
    currentPage = p;
    $$('.dot', dotsEl).forEach((d, i) => d.classList.toggle('active', i === p));
  }
  function goTo(p) {
    const n = pageCount();
    p = (p + n) % n;
    const card = track.children[p * perView()];
    if (card) track.scrollTo({ left: card.offsetLeft - track.firstElementChild.offsetLeft, behavior: 'smooth' });
    setActiveDot(p);
  }
  let scrollTimer;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const c = track.firstElementChild;
      if (!c) return;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      const idx = Math.round(track.scrollLeft / (c.offsetWidth + 24));
      setActiveDot(atEnd ? pageCount() - 1 : Math.min(pageCount() - 1, Math.floor(idx / perView())));
    }, 90);
  }, { passive: true });
  $('#revPrev').addEventListener('click', () => goTo(currentPage - 1));
  $('#revNext').addEventListener('click', () => goTo(currentPage + 1));
  dotsEl.addEventListener('click', e => { const d = e.target.closest('.dot'); if (d) goTo(+d.dataset.page); });
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(currentPage + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(currentPage - 1); }
  });
  track.addEventListener('click', e => {
    const b = e.target.closest('[data-del]');
    if (!b) return;
    userReviews.splice(+b.dataset.del, 1);
    store.set('rr-reviews', userReviews);
    currentPage = 0;
    renderReviews();
    track.scrollTo({ left: 0 });
    toast('Your review was removed', 'fa-trash-can');
  });

  // Autoplay, paused while the visitor is interacting
  let paused = false;
  const slider = $('.reviews-slider');
  ['mouseenter', 'focusin', 'touchstart'].forEach(ev => slider.addEventListener(ev, () => { paused = true; }, { passive: true }));
  ['mouseleave', 'focusout'].forEach(ev => slider.addEventListener(ev, () => { paused = false; }));
  setInterval(() => { if (!paused && !document.hidden && !modal.classList.contains('show')) goTo(currentPage + 1); }, 6000);
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { currentPage = 0; buildDots(); track.scrollTo({ left: 0 }); }, 200); });

  // Write a review
  const RATING_WORDS = ['Tap a star to rate', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent!'];
  $('#writeReviewBtn').addEventListener('click', () => {
    openModal(`
      <h3 class="modal-title">Share Your Experience</h3>
      <p class="modal-sub">Your review appears on this page right away.</p>
      <form id="reviewForm" novalidate>
        <div class="form-grid">
          <div class="field full">
            <label>Your rating</label>
            <div class="star-picker" id="starPicker" role="radiogroup" aria-label="Rating">
              ${[1, 2, 3, 4, 5].map(n => `<button type="button" data-star="${n}" role="radio" aria-checked="false" aria-label="${n} star${n > 1 ? 's' : ''}"><i class="fa-solid fa-star"></i></button>`).join('')}
            </div>
            <span class="rating-label" id="ratingLabel">${RATING_WORDS[0]}</span>
            <input type="hidden" id="revRating" value="" data-rule="rating">
            <span class="error-msg"></span>
          </div>
          ${field('revName', 'Your name', 'fa-regular fa-user', '<input id="revName" type="text" placeholder="e.g. Riya Sharma" maxlength="40" data-rule="name">')}
          ${field('revCity', 'City (optional)', 'fa-solid fa-city', '<input id="revCity" type="text" placeholder="e.g. Mumbai" maxlength="30">')}
          ${field('revDish', 'What did you order?', 'fa-solid fa-utensils', `<select id="revDish"><option value="">Choose a dish (optional)</option>${MENU_ITEMS.map(i => `<option>${esc(i.name)}</option>`).join('')}</select>`, true)}
          ${field('revText', 'Your review', 'fa-regular fa-comment-dots', '<textarea id="revText" rows="4" maxlength="300" placeholder="Tell us about the food, service and ambience…" data-rule="review"></textarea>', true)}
        </div>
        <div class="char-count"><span id="charCount">0</span>/300</div>
        <button type="submit" class="btn btn-primary btn-block form-submit"><i class="fa-solid fa-paper-plane"></i> Post Review</button>
      </form>`);
    const picker = $('#starPicker'), ratingIn = $('#revRating'), label = $('#ratingLabel');
    const paint = n => $$('button', picker).forEach((b, i) => b.classList.toggle('on', i < n));
    picker.addEventListener('mouseover', e => { const b = e.target.closest('[data-star]'); if (b) paint(+b.dataset.star); });
    picker.addEventListener('mouseleave', () => paint(+ratingIn.value || 0));
    picker.addEventListener('click', e => {
      const b = e.target.closest('[data-star]');
      if (!b) return;
      ratingIn.value = b.dataset.star;
      paint(+b.dataset.star);
      $$('button', picker).forEach(x => x.setAttribute('aria-checked', String(x === b)));
      label.textContent = RATING_WORDS[+b.dataset.star];
      picker.closest('.field').classList.remove('invalid');
    });
    $('#revText').addEventListener('input', e => { $('#charCount').textContent = e.target.value.length; });
    $('#reviewForm').addEventListener('submit', e => {
      e.preventDefault();
      if (!validate(e.target)) return;
      userReviews.unshift({
        name: $('#revName').value.trim(), city: $('#revCity').value.trim(), rating: +ratingIn.value,
        dish: $('#revDish').value, text: $('#revText').value.trim(), date: todayStr(), mine: true
      });
      store.set('rr-reviews', userReviews);
      closeModal();
      currentPage = 0;
      renderReviews(true);
      track.scrollTo({ left: 0 });
      $('#reviews').scrollIntoView({ behavior: 'smooth', block: 'start' });
      toast('Thank you! Your review is now live', 'fa-heart');
    });
  });

  /* =========================================================
     RESERVATION
     ========================================================= */
  const resForm = $('#reservationForm'), dateIn = $('#resDate'), timeSel = $('#resTime');
  const SLOT_GROUPS = [
    { label: 'Lunch', from: 12 * 60, to: 15 * 60 },
    { label: 'Dinner', from: 19 * 60, to: 23 * 60 }
  ];
  const timeLabel = m => { const h = Math.floor(m / 60), mm = m % 60; return `${(h % 12) || 12}:${pad(mm)} ${h < 12 ? 'AM' : 'PM'}`; };
  function fillSlots() {
    const isToday = dateIn.value === todayStr();
    const now = new Date(), nowM = now.getHours() * 60 + now.getMinutes();
    const prev = timeSel.value;
    timeSel.innerHTML = '<option value="">Select a time</option>' + SLOT_GROUPS.map(g => {
      let opts = '';
      for (let m = g.from; m <= g.to; m += 30) {
        const off = isToday && m <= nowM + 30;
        opts += `<option value="${timeLabel(m)}"${off ? ' disabled' : ''}>${timeLabel(m)}${off ? ' — unavailable' : ''}</option>`;
      }
      return `<optgroup label="${g.label}">${opts}</optgroup>`;
    }).join('');
    const keep = prev && $(`option[value="${prev}"]:not([disabled])`, timeSel);
    timeSel.value = keep ? prev : '';
  }
  const tomorrowStr = () => { const d = new Date(); d.setDate(d.getDate() + 1); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  dateIn.min = todayStr();
  const nowMins = new Date().getHours() * 60 + new Date().getMinutes();
  dateIn.value = nowMins > 22 * 60 + 30 ? tomorrowStr() : todayStr();
  fillSlots();
  dateIn.addEventListener('change', fillSlots);

  resForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate(resForm)) return;
    const btn = $('button[type="submit"]', resForm);
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Confirming…';
    setTimeout(() => {
      const d = new Date(dateIn.value + 'T12:00:00');
      const rows = [
        ['Name', $('#resName').value.trim()],
        ['Date', d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })],
        ['Time', timeSel.value],
        ['Guests', $('#resGuests').value]
      ];
      if ($('#resOccasion').value) rows.push(['Occasion', $('#resOccasion').value]);
      openModal(successHTML('Table Reserved!', `We can't wait to host you, ${esc($('#resName').value.trim().split(' ')[0])}.`, 'Booking ID: ' + refId('RES'), rows, 'This is a demo website, so no real booking was made.'));
      resForm.reset();
      dateIn.value = todayStr();
      fillSlots();
      $('#resGuests').value = '2 Guests';
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-regular fa-calendar-check"></i> Confirm Reservation';
    }, 900);
  });

  /* =========================================================
     CONTACT & FOOTER
     ========================================================= */
  function updateOpenStatus() {
    const el = $('#openStatus'), d = new Date(), m = d.getHours() * 60 + d.getMinutes();
    const lunch = m >= 720 && m < 930, dinner = m >= 1140 && m < 1410;
    if (lunch || dinner) { el.className = 'status-pill open'; el.textContent = `Open now · until ${lunch ? '3:30 PM' : '11:30 PM'}`; }
    else { el.className = 'status-pill closed'; el.textContent = `Closed · opens ${m < 720 ? 'at 12 PM' : m < 1140 ? 'at 7 PM' : 'tomorrow 12 PM'}`; }
  }
  updateOpenStatus(); setInterval(updateOpenStatus, 60000);

  $('#copyAddress').addEventListener('click', () => {
    const text = '14 Heritage Lane, Hauz Khas Village, New Delhi 110016';
    const done = () => toast('Address copied to clipboard', 'fa-copy');
    try {
      navigator.clipboard.writeText(text).then(done, () => toast(text, 'fa-location-dot'));
    } catch (err) { toast(text, 'fa-location-dot'); }
  });

  $('#newsletterForm').addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('#newsEmail'), form = e.target;
    if (RULES.email(inp.value) !== true) {
      form.classList.remove('invalid'); void form.offsetWidth; form.classList.add('invalid');
      toast('Please enter a valid email address', 'fa-circle-exclamation');
      return;
    }
    form.classList.remove('invalid');
    inp.value = '';
    toast('Subscribed! Welcome to the Rasoi family', 'fa-envelope-circle-check');
  });

  $('#year').textContent = new Date().getFullYear();

  /* ---------- First render ---------- */
  renderMenu();
  renderReviews();
  updateCartUI();
  $('#cartCount').classList.remove('bump');
  observeReveal();
})();
