// Client-side behaviour for the order page. All static text is already rendered
// server-side in the right language; this script only reacts to user input.
//
// Nothing is preselected. Every pick (apparel, pet name, design, colour when a design has several,
// size, the visitor's name and mobile number, governorate, address) is the visitor's own and is
// required before the order can go to WhatsApp.

import type { ProductId } from '../data/site';
import type { Dictionary, Lang } from '../i18n/types';

export interface OrderConfig {
  lang: Lang;
  whatsappNumber: string;
  currency: string;
  prices: Record<ProductId, number>;
  governorates: { id: string; name: string; shipping: number }[];
  designs: {
    name: string;
    title: string;
    desc: string;
    artwork: string;
    colors: { hex: string; name: string; mockups: Record<ProductId, { src: string; srcset: string }> }[];
  }[];
  text: {
    products: Record<ProductId, string>;
    summary: Dictionary['summary'];
    whatsapp: Dictionary['whatsapp'];
    validation: Dictionary['validation'];
    waError: string;
    previewHint: string;
    pawTrail: Dictionary['pawTrail'];
  };
}

type Design = OrderConfig['designs'][number];

interface SavedState {
  product: ProductId | null;
  petName: string;
  design: string | null;
  colorIndexByDesign: Record<string, number | null>;
  size: string | null;
  name: string;
  phone: string;
  gov: string;
  address: string;
}

const STATE_KEY = 'furu-order-state';
const DASH = '—';

/**
 * An Egyptian mobile number in its local form (01XXXXXXXXX), or null. Accepts Arabic-Indic
 * digits, spaces and dashes, and the +20 / 0020 country prefix.
 */
function normalizePhone(raw: string): string | null {
  const digits = raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, '');
  const local = digits.replace(/^(?:0020|20)(?=1\d{9}$)/, '0');
  return /^01[0125]\d{8}$/.test(local) ? local : null;
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const picked = (name: string) => document.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Restart a CSS animation class on an element. */
function replay(el: Element, className: string) {
  el.classList.remove(className);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(className);
}

export function initOrderPage(): void {
  const cfg: OrderConfig = JSON.parse($('order-config').textContent!);
  const { text, currency } = cfg;
  const money = (n: number) => `${n} ${currency}`;

  /** null until the visitor picks a colour for that design. */
  const colorIndexByDesign: Record<string, number | null> = Object.fromEntries(cfg.designs.map((d) => [d.name, null]));

  const petInput = $<HTMLInputElement>('pet-name');
  const nameInput = $<HTMLInputElement>('customer-name');
  const phoneInput = $<HTMLInputElement>('customer-phone');
  const addressInput = $<HTMLTextAreaElement>('address-details');
  const govSelect = $<HTMLSelectElement>('gov-select');

  // ---- State readers -------------------------------------------------------

  const getProduct = () => (picked('product_type')?.value as ProductId | undefined) ?? null;
  const getDesign = () => cfg.designs.find((d) => d.name === picked('design_style')?.value) ?? null;
  const getSize = () => picked('size')?.value ?? null;
  const getGovernorate = () => cfg.governorates.find((g) => g.id === govSelect.value) ?? null;
  const needsColorPick = (design: Design) => design.colors.length > 1;
  /** The chosen colour, the only colour of a single-colour design, or null if not picked yet. */
  const getColor = (design: Design) => {
    if (!needsColorPick(design)) return design.colors[0];
    const index = colorIndexByDesign[design.name];
    return index == null ? null : (design.colors[index] ?? null);
  };

  // ---- Required steps ------------------------------------------------------

  interface Step {
    key: string;
    done: () => boolean;
    message: () => string;
    /** Element to focus when this step is missing on send. */
    target: () => HTMLElement | null;
    /** Text fields of this step to outline in red while it is missing. */
    badFields?: () => HTMLElement[];
  }

  const group = (key: string) => document.querySelector<HTMLElement>(`[data-step="${key}"]`)!;
  const firstRadio = (name: string) => document.querySelector<HTMLInputElement>(`input[name="${name}"]:not(:disabled)`);
  const textFields = [petInput, nameInput, phoneInput, govSelect, addressInput];

  const nameMissing = () => !nameInput.value.trim();
  const phoneBad = () => !normalizePhone(phoneInput.value);
  const contactBadFields = () => [nameMissing() && nameInput, phoneBad() && phoneInput].filter(Boolean) as HTMLElement[];

  const steps: Step[] = [
    { key: 'product', done: () => !!getProduct(), message: () => text.validation.product, target: () => firstRadio('product_type') },
    {
      key: 'pet',
      done: () => !!petInput.value.trim(),
      message: () => text.validation.pet,
      target: () => petInput,
      badFields: () => [petInput],
    },
    {
      key: 'design',
      done: () => {
        const d = getDesign();
        return !!d && !!getColor(d);
      },
      message: () => (getDesign() ? text.validation.color : text.validation.design),
      target: () => (getDesign() ? document.querySelector<HTMLElement>('.color-circle-btn') : firstRadio('design_style')),
    },
    { key: 'size', done: () => !!getSize(), message: () => text.validation.size, target: () => firstRadio('size') },
    {
      key: 'contact',
      done: () => contactBadFields().length === 0,
      message: () =>
        [nameMissing() && text.validation.name, phoneBad() && text.validation.phone].filter(Boolean).join(' • '),
      target: () => contactBadFields()[0] ?? null,
      badFields: contactBadFields,
    },
    {
      key: 'gov',
      done: () => !!getGovernorate(),
      message: () => text.validation.gov,
      target: () => govSelect,
      badFields: () => [govSelect],
    },
    {
      key: 'address',
      done: () => !!addressInput.value.trim(),
      message: () => text.validation.address,
      target: () => addressInput,
      badFields: () => [addressInput],
    },
  ];

  // ---- Rendering -----------------------------------------------------------

  function renderSwatches() {
    const design = getDesign() ?? cfg.designs[0];
    const bar = document.querySelector<HTMLElement>('.color-swatches-bar')!;
    const multi = needsColorPick(design);

    bar.style.display = multi ? 'flex' : 'none';
    if (!multi) return;

    const active = getDesign() ? colorIndexByDesign[design.name] : null;
    const container = $('swatch-circles');
    container.replaceChildren(
      ...design.colors.map((c, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `color-circle-btn${i === active ? ' active' : ''}`;
        btn.style.backgroundColor = c.hex;
        btn.title = c.name;
        btn.setAttribute('aria-label', c.name);
        btn.setAttribute('aria-pressed', String(i === active));
        btn.dataset.colorIndex = String(i);
        const item = document.createElement('span');
        item.className = `swatch-item${i === active ? ' active' : ''}`;
        const name = document.createElement('span');
        name.className = 'swatch-name';
        name.setAttribute('aria-hidden', 'true');
        name.textContent = c.name;
        item.append(btn, name);
        return item;
      }),
    );
  }

  function renderPreview() {
    const product = getProduct();
    const design = getDesign();
    // Until the visitor picks, show the first design on a T-shirt as a sample.
    const shownProduct = product ?? 'tshirt';
    const shownDesign = design ?? cfg.designs[0];
    const color = getColor(shownDesign);
    const shownColor = color ?? shownDesign.colors[0];

    const parts = [product ? text.products[product] : null, design?.name ?? null].filter(Boolean);
    $('preview-item-badge').textContent = parts.length ? parts.join(' • ') : text.previewHint;
    $('swatch-color-name').textContent = design && color ? color.name : '';

    const img = $<HTMLImageElement>('garment-preview-img');
    const mockup = shownColor.mockups[shownProduct];
    if (img.getAttribute('src') !== mockup.src) {
      img.srcset = mockup.srcset;
      img.src = mockup.src;
      replay($('garment-preview-img').parentElement!, 'is-swapping');
    }
    img.alt = `${text.products[shownProduct]} — ${shownDesign.name} — ${shownColor.name}`;

    const overlay = $('preview-pet-overlay');
    const petName = petInput.value.trim();
    overlay.textContent = petName ? `🐾 ${petName}` : '';
    overlay.classList.toggle('visible', Boolean(petName));
  }

  /** XXL exists for hoodies only; it is hidden until the hoodie is picked. */
  function syncSizes() {
    const isHoodie = getProduct() === 'hoodie';
    const xxl = $<HTMLInputElement>('size-xxl');
    const xxlLabel = document.querySelector<HTMLElement>('label[for="size-xxl"]')!;
    xxl.disabled = !isHoodie;
    xxlLabel.style.display = isHoodie ? 'flex' : 'none';
    // Never move the visitor to a size they did not pick: clear it so they choose again.
    if (!isHoodie && xxl.checked) xxl.checked = false;
  }

  /** Set a summary value; empty values are muted, and a changed value flashes briefly. */
  function setValue(el: HTMLElement, value: string, missingText = DASH) {
    const next = value || missingText;
    if (el.textContent !== next) {
      el.textContent = next;
      if (value) replay(el, 'flash');
    }
    el.classList.toggle('is-missing', !value);
  }

  function updateSummary() {
    const s = text.summary;
    const product = getProduct();
    const design = getDesign();
    const color = design ? getColor(design) : null;
    const gov = getGovernorate();
    const itemPrice = product ? cfg.prices[product] : null;
    const allFreeShipping = cfg.governorates.every((g) => g.shipping === 0);

    setValue($('sum-product'), product ? text.products[product] : '');
    setValue($('sum-pet'), petInput.value.trim());
    setValue($('sum-design'), design?.name ?? '');
    $('sum-color-row').style.display = design && !needsColorPick(design) ? 'none' : 'flex';
    setValue($('sum-color'), color?.name ?? '');
    setValue($('sum-size'), getSize() ?? '');
    const phone = normalizePhone(phoneInput.value) ?? phoneInput.value.trim();
    setValue($('sum-contact'), [nameInput.value.trim(), phone].filter(Boolean).join(' • '));
    setValue($('sum-gov'), gov?.name ?? '', s.missingGov);
    setValue(
      $('sum-shipping'),
      gov ? (gov.shipping === 0 ? s.missingShipping : money(gov.shipping)) : '',
      s.missingShipping,
    );
    setValue($('sum-address'), addressInput.value.trim(), s.missingAddress);

    // Until a governorate is chosen the total excludes shipping, and its label says so.
    const totalLabel = gov ? s.total : s.totalNoShipping;
    const total = itemPrice == null ? '' : money(itemPrice + (gov?.shipping ?? 0));
    const deposit = itemPrice == null ? null : itemPrice / 2;
    setValue($('sum-item-price'), itemPrice == null ? '' : money(itemPrice));
    $('sum-total-label').textContent = totalLabel;
    setValue($('sum-price'), total);
    setValue($('sum-deposit'), deposit == null ? '' : money(deposit));
    setValue(
      $('sum-on-delivery'),
      deposit == null || itemPrice == null
        ? ''
        : gov || allFreeShipping
          ? money(itemPrice - deposit + (gov?.shipping ?? 0))
          : `${money(itemPrice - deposit)} ${s.plusShipping}`,
    );
    $('bar-total-label').textContent = totalLabel;
    const minPrice = Math.min(...Object.values(cfg.prices));
    setValue($('bar-total'), total, `${s.startsFrom} ${money(minPrice)}`);

    updateProgress();
    sticky.refresh();
  }

  // ---- Progress: step checkmarks, paw trail, ready state --------------------

  let wasComplete = false;

  function updateProgress() {
    let count = 0;
    for (const step of steps) {
      const done = step.done();
      if (done) count++;
      group(step.key).classList.toggle('is-done', done);
    }
    const complete = count === steps.length;

    document.querySelectorAll<HTMLElement>('[data-paw-trail]').forEach((trail) => {
      trail.querySelectorAll('.paw').forEach((paw, i) => paw.classList.toggle('on', i < count));
      trail.classList.toggle('complete', complete);
      const label = trail.querySelector('[data-paw-count]')!;
      label.textContent = complete ? text.pawTrail.done : `${count} ${text.pawTrail.of} ${steps.length}`;
    });
    document.querySelectorAll<HTMLElement>('[data-send-order]').forEach((b) => b.classList.toggle('is-ready', complete));

    if (complete && !wasComplete && initialised) {
      document.querySelectorAll('[data-send-order]').forEach((b) => replay(b, 'celebrate'));
      pawBurst();
    }
    wasComplete = complete;
  }

  /** The creative moment: when the last step is done, a burst of paw prints from the send button. */
  function pawBurst() {
    if (reducedMotion()) return;
    const barButton = $('bar-send');
    const onPhone = window.innerWidth <= 840 && !$('mobile-order-bar').classList.contains('is-hidden');
    const rect = (onPhone ? barButton : $('btn-whatsapp')).getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;

    const colors = ['#D35D43', '#3D5A45', '#DCA042', '#1A1A1A'];
    const layer = document.createElement('div');
    layer.className = 'paw-burst';
    layer.setAttribute('aria-hidden', 'true');
    const x0 = rect.left + rect.width / 2;
    const y0 = rect.top + rect.height / 2;

    for (let i = 0; i < 14; i++) {
      const paw = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      paw.setAttribute('viewBox', '0 0 24 24');
      paw.innerHTML =
        '<ellipse cx="12" cy="16" rx="5.2" ry="4.4"/><ellipse cx="5.6" cy="10.6" rx="2.2" ry="2.7"/>' +
        '<ellipse cx="9.6" cy="6.6" rx="2.2" ry="2.8"/><ellipse cx="14.4" cy="6.6" rx="2.2" ry="2.8"/>' +
        '<ellipse cx="18.4" cy="10.6" rx="2.2" ry="2.7"/>';
      paw.style.fill = colors[i % colors.length];
      paw.style.left = `${x0}px`;
      paw.style.top = `${y0}px`;
      layer.appendChild(paw);

      // Mostly upward fan so the paws stay on screen above a bottom bar.
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
      const distance = 90 + Math.random() * 120;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;
      const spin = (Math.random() - 0.5) * 120;
      paw.animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.3) rotate(0deg)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${spin}deg)`, opacity: 1, offset: 0.7 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 24}px)) scale(0.9) rotate(${spin}deg)`, opacity: 0 },
        ],
        { duration: 1100 + Math.random() * 300, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' },
      );
    }
    document.body.appendChild(layer);
    window.setTimeout(() => layer.remove(), 1600);
  }

  function renderAll() {
    syncSizes();
    renderSwatches();
    renderPreview();
    updateSummary();
  }

  // ---- Validation and WhatsApp ---------------------------------------------

  /** Mark every missing step. With focus, also bring the first one into view. */
  function showValidation(focus: boolean): boolean {
    const missing = steps.filter((s) => !s.done());
    for (const step of steps) {
      const invalid = missing.includes(step);
      const g = group(step.key);
      if (invalid && focus) replay(g, 'shake');
      g.classList.toggle('is-invalid', invalid);
    }
    const badFields = new Set(missing.flatMap((s) => s.badFields?.() ?? []));
    for (const field of textFields) {
      const invalid = badFields.has(field);
      field.classList.toggle('is-invalid', invalid);
      field.setAttribute('aria-invalid', String(invalid));
    }
    const error = $('order-error');
    error.hidden = missing.length === 0;
    error.textContent = missing.length ? `${text.validation.intro} ${missing.map((s) => s.message()).join(' • ')}` : '';

    if (focus && missing.length) {
      const first = missing[0];
      group(first.key).scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' });
      first.target()?.focus({ preventScroll: true });
    }
    return missing.length === 0;
  }

  /** Once the visitor has seen errors, update them as they fix things (without jumping around). */
  function revalidate() {
    if (!$('order-error').hidden) showValidation(false);
  }

  function buildMessage(): string {
    const w = text.whatsapp;
    // All guaranteed by showValidation().
    const product = getProduct()!;
    const design = getDesign()!;
    const gov = getGovernorate()!;
    const itemPrice = cfg.prices[product];
    const divider = '---------------------------';

    return [
      w.greeting,
      '',
      w.intro,
      divider,
      `${w.item}: ${text.products[product]}`,
      `${w.pet}: ${petInput.value.trim()}`,
      `${w.design}: ${design.name}`,
      `${w.color}: ${getColor(design)!.name}`,
      `${w.size}: ${getSize()}`,
      divider,
      `${w.name}: ${nameInput.value.trim()}`,
      `${w.phone}: ${normalizePhone(phoneInput.value)}`,
      `${w.gov}: ${gov.name}`,
      `${w.address}: ${addressInput.value.trim()}`,
      divider,
      `${w.itemPrice}: ${money(itemPrice)}`,
      `${w.shipping}: ${gov.shipping === 0 ? text.summary.missingShipping : money(gov.shipping)}`,
      `${w.total}: ${money(itemPrice + gov.shipping)}`,
      `${w.deposit}: ${money(itemPrice / 2)}`,
      divider,
      w.photoLine,
    ].join('\n');
  }

  function sendToWhatsApp() {
    if (!showValidation(true)) return;
    try {
      const url = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(buildMessage())}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch {
      $('notice-desc').textContent = text.waError;
    }
  }

  // ---- Dialogs -------------------------------------------------------------

  const openDialog = (id: string) => $<HTMLDialogElement>(id).showModal();

  function switchChartTab(product: ProductId) {
    document.querySelectorAll<HTMLButtonElement>('[data-chart-tab]').forEach((tab) => {
      const active = tab.dataset.chartTab === product;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll<HTMLTableElement>('[data-chart]').forEach((table) => {
      table.hidden = table.dataset.chart !== product;
    });
  }

  function openLightbox(designName: string) {
    const design = cfg.designs.find((d) => d.name === designName)!;
    const img = $<HTMLImageElement>('lightbox-img');
    img.src = design.artwork;
    img.alt = design.title;
    $('lightbox-title').textContent = design.title;
    $('lightbox-desc').textContent = design.desc;
    openDialog('lightbox-modal');
  }

  document.querySelectorAll<HTMLDialogElement>('dialog.modal-overlay').forEach((dialog) => {
    // The dialog element itself is the dimmed backdrop; clicks on it (not the box) close it.
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  });

  // ---- Language switch: keep the half-filled order when changing language ----

  function saveState() {
    const state: SavedState = {
      product: getProduct(),
      petName: petInput.value,
      design: getDesign()?.name ?? null,
      colorIndexByDesign,
      size: getSize(),
      name: nameInput.value,
      phone: phoneInput.value,
      gov: govSelect.value,
      address: addressInput.value,
    };
    try {
      sessionStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable (private mode): switching language just resets the form */
    }
  }

  function restoreState() {
    let state: SavedState | null = null;
    try {
      state = JSON.parse(sessionStorage.getItem(STATE_KEY) ?? 'null');
      sessionStorage.removeItem(STATE_KEY);
    } catch {
      return;
    }
    if (!state) return;

    const pick = (name: string, value: string | null) => {
      if (!value) return;
      const input = document.querySelector<HTMLInputElement>(`input[name="${name}"][value="${CSS.escape(value)}"]`);
      if (input) input.checked = true;
    };
    pick('product_type', state.product);
    pick('design_style', state.design);
    syncSizes();
    pick('size', state.size);
    petInput.value = state.petName ?? '';
    nameInput.value = state.name ?? '';
    phoneInput.value = state.phone ?? '';
    addressInput.value = state.address ?? '';
    if (cfg.governorates.some((g) => g.id === state!.gov)) govSelect.value = state.gov;
    for (const d of cfg.designs) {
      const idx = state.colorIndexByDesign?.[d.name];
      if (typeof idx === 'number' && d.colors[idx]) colorIndexByDesign[d.name] = idx;
    }
  }

  // ---- Sticky summary (desktop): scrolls with the page when taller than the viewport ----

  const sticky = (() => {
    const card = document.querySelector<HTMLElement>('.summary-card')!;
    const margin = 20;
    let cardHeight = card.offsetHeight;
    let lastScrollY = window.scrollY;
    let top = margin;

    new ResizeObserver(() => {
      cardHeight = card.offsetHeight;
      update(false);
    }).observe(card);

    function update(isScroll: boolean) {
      if (window.innerWidth <= 840) {
        card.style.top = '';
        lastScrollY = window.scrollY;
        top = margin;
        return;
      }
      const minTop = Math.min(margin, window.innerHeight - cardHeight - margin);
      const scrollY = Math.max(0, window.scrollY);
      const delta = isScroll ? scrollY - lastScrollY : 0;
      lastScrollY = scrollY;
      top = scrollY <= 0 ? margin : Math.max(minTop, Math.min(margin, top - delta));
      card.style.top = `${Math.round(top)}px`;
    }

    window.addEventListener('scroll', () => update(true), { passive: true });
    window.addEventListener('resize', () => update(false));
    return { refresh: () => update(false) };
  })();

  // ---- Event wiring --------------------------------------------------------

  document.addEventListener('change', (e) => {
    const target = e.target as HTMLInputElement;
    if (target.name === 'product_type') {
      syncSizes();
      renderPreview();
    } else if (target.name === 'design_style') {
      renderSwatches();
      renderPreview();
    } else if (target.name !== 'size' && target.id !== 'gov-select') {
      return;
    }
    updateSummary();
    revalidate();
  });

  petInput.addEventListener('input', () => {
    renderPreview();
    updateSummary();
    revalidate();
  });
  for (const field of [nameInput, phoneInput, addressInput]) {
    field.addEventListener('input', () => {
      updateSummary();
      revalidate();
    });
  }

  document.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(
      '[data-color-index], [data-zoom], [data-open-dialog], [data-close-dialog], [data-chart-tab], #btn-open-chart, [data-send-order], #lang-toggle',
    );
    if (!el) return;

    if (el.dataset.colorIndex !== undefined) {
      // A colour belongs to a design: picking one before a design picks the sample design shown.
      let design = getDesign();
      if (!design) {
        firstRadio('design_style')!.checked = true;
        design = getDesign()!;
      }
      colorIndexByDesign[design.name] = Number(el.dataset.colorIndex);
      renderSwatches();
      renderPreview();
      updateSummary();
      revalidate();
    } else if (el.dataset.zoom !== undefined) {
      // The zoom button sits inside the design card's <label>; don't select the card.
      e.preventDefault();
      e.stopPropagation();
      openLightbox(el.dataset.zoom);
    } else if (el.dataset.openDialog !== undefined) {
      openDialog(el.dataset.openDialog);
    } else if (el.dataset.closeDialog !== undefined) {
      el.closest('dialog')?.close();
    } else if (el.dataset.chartTab !== undefined) {
      switchChartTab(el.dataset.chartTab as ProductId);
    } else if (el.id === 'btn-open-chart') {
      switchChartTab(getProduct() ?? 'tshirt');
      openDialog('size-modal');
    } else if (el.dataset.sendOrder !== undefined) {
      sendToWhatsApp();
    } else if (el.id === 'lang-toggle') {
      saveState();
    }
  });

  // ---- Phone order bar: hidden while the intro steps or the summary's own send button are on screen,
  // so it never covers the first choices ----

  const bar = $('mobile-order-bar');
  const barHiders = [document.querySelector('.steps'), document.querySelector('.summary-card')].filter((el): el is HTMLElement => !!el);
  const hiderVisible = new Map<Element, boolean>();
  const barObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) hiderVisible.set(entry.target, entry.isIntersecting);
    bar.classList.toggle('is-hidden', [...hiderVisible.values()].some(Boolean));
  });
  barHiders.forEach((el) => barObserver.observe(el));

  let initialised = false;
  restoreState();
  renderAll();
  initialised = true;
}
