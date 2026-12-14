/**
 * Автосервис FIXHUB (г. Ржев) — Vanilla JS Interactive Logic
 * Sticky Header, Mobile Drawer, Instant Scroll Reveal (record_demo.py friendly),
 * Service Tabs, Real-time Cost Calculator with Telegram Export, and Booking Modal.
 */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileMenu();
  initScrollReveal();
  initServiceTabs();
  initCalculator();
  initBookingModal();
});

/* ==========================================================================
   1. Sticky Header
   ========================================================================== */
function initStickyHeader() {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 18);
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
}

/* ==========================================================================
   2. Mobile Drawer Menu
   ========================================================================== */
function initMobileMenu() {
  const openBtn = document.getElementById('mobileMenuOpen');
  const closeBtn = document.getElementById('mobileMenuClose');
  const backdrop = document.getElementById('mobileMenuBackdrop');
  const menu = document.getElementById('mobileMenu');
  const links = document.querySelectorAll('.mobile-nav-link');

  if (!openBtn || !menu) return;

  const openMenu = () => {
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const closeMenu = () => {
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  openBtn.addEventListener('click', openMenu);
  closeBtn?.addEventListener('click', closeMenu);
  backdrop?.addEventListener('click', closeMenu);
  links.forEach((link) => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      closeMenu();
    }
  });
}

/* ==========================================================================
   3. Demo-Safe Scroll Reveal (Triggers early so no blank blocks appear)
   ========================================================================== */
function initScrollReveal() {
  const nodes = document.querySelectorAll('[data-reveal]');
  if (!nodes.length) return;

  if (!('IntersectionObserver' in window)) {
    nodes.forEach((n) => n.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.01,
      rootMargin: '0px 0px 140px 0px',
    }
  );

  nodes.forEach((node) => observer.observe(node));
}

/* ==========================================================================
   4. Service Tabs
   ========================================================================== */
function initServiceTabs() {
  const tabBtns = document.querySelectorAll('[role="tab"]');
  const panels = document.querySelectorAll('[role="tabpanel"]');
  if (!tabBtns.length) return;

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.tabTarget;
      tabBtns.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      panels.forEach((panel) => panel.classList.toggle('hidden', panel.id !== targetId));
    });
  });
}

/* ==========================================================================
   5. Real-time Cost Calculator + Telegram Pre-filled Message
   ========================================================================== */
const calcState = {
  carClass: 'Легковой',
  multiplier: 1.0,
  selected: [],
  total: 0,
};

function roundPrice(val) {
  return Math.round(val / 100) * 100;
}

function formatRub(val) {
  return new Intl.NumberFormat('ru-RU').format(roundPrice(val)) + ' ₽';
}

function initCalculator() {
  const classBtns = document.querySelectorAll('.calc-class-btn');
  const inputs = document.querySelectorAll('.calc-service-input');

  const classEl = document.getElementById('calcClassText');
  const chipsEl = document.getElementById('calcSelectedChips');
  const totalEl = document.getElementById('calcTotalPrice');
  const tgBtn = document.getElementById('calcTelegramBtn');
  const modalBtn = document.getElementById('calcModalBtn');

  if (!classBtns.length || !inputs.length) return;

  const recalculate = () => {
    const selected = [];
    let total = 0;

    inputs.forEach((input) => {
      const base = Number(input.dataset.price || 0);
      const name = input.dataset.name || '';
      const scaled = roundPrice(base * calcState.multiplier);

      const label = input.closest('.calc-service-label');
      if (label) {
        label.classList.toggle('is-checked', input.checked);
        const priceEl = label.querySelector('.calc-item-price');
        if (priceEl) {
          priceEl.textContent = `от ${new Intl.NumberFormat('ru-RU').format(scaled)} ₽`;
        }
      }

      if (input.checked) {
        selected.push({ name, price: scaled });
        total += scaled;
      }
    });

    calcState.selected = selected;
    calcState.total = total;

    if (classEl) {
      const multStr = calcState.multiplier.toFixed(1);
      classEl.textContent = `${calcState.carClass} (×${multStr})`;
    }

    if (totalEl) {
      totalEl.textContent = total > 0 ? `от ${formatRub(total)}` : '0 ₽';
    }

    if (chipsEl) {
      if (!selected.length) {
        chipsEl.innerHTML =
          '<span style="font-size:12px;color:#94a3b8;">Отметьте нужные работы слева для расчёта</span>';
      } else {
        chipsEl.innerHTML = selected
          .map((item) => `<span class="calc-chip">${item.name}</span>`)
          .join('');
      }
    }

    const hasSelection = selected.length > 0;
    if (tgBtn) {
      const servicesList = selected.map((s) => `• ${s.name} (от ${formatRub(s.price)})`).join('\n');
      const tgMessage = [
        'Здравствуйте! Расчёт с сайта FIXHUB:',
        `Категория авто: ${calcState.carClass}`,
        'Интересуют работы:',
        servicesList || '• Диагностика',
        `Ориентировочно: от ${formatRub(total)}`,
      ].join('\n');

      tgBtn.href = `https://t.me/+79956921269?text=${encodeURIComponent(tgMessage)}`;
      tgBtn.classList.toggle('is-disabled', !hasSelection);
      tgBtn.setAttribute('aria-disabled', String(!hasSelection));
    }

    if (modalBtn) {
      modalBtn.disabled = !hasSelection;
    }
  };

  classBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      classBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      calcState.carClass = btn.dataset.className || 'Легковой';
      calcState.multiplier = parseFloat(btn.dataset.multiplier || '1.0');
      recalculate();
    });
  });

  inputs.forEach((input) => {
    input.addEventListener('change', recalculate);
  });

  if (modalBtn) {
    modalBtn.addEventListener('click', () => {
      if (!calcState.selected.length) return;
      const names = calcState.selected.map((s) => s.name).join(', ');
      openBookingModal(
        `${names} — ${calcState.carClass} (ориентир: от ${formatRub(calcState.total)})`
      );
    });
  }

  recalculate();
}

/* ==========================================================================
   6. Booking Modal
   ========================================================================== */
let openModalHandler = null;

function openBookingModal(prefillIssue = '') {
  if (typeof openModalHandler === 'function') {
    openModalHandler(prefillIssue);
  }
}

function initBookingModal() {
  const modal = document.getElementById('bookingModal');
  const backdrop = document.getElementById('bookingBackdrop');
  const closeBtns = document.querySelectorAll('[data-close-modal]');
  const triggers = document.querySelectorAll('[data-open-booking]');
  const form = document.getElementById('bookingForm');
  const formWrap = document.getElementById('bookingFormWrap');
  const successWrap = document.getElementById('bookingSuccessWrap');
  const successDetails = document.getElementById('bookingSuccessDetails');
  const resetBtn = document.getElementById('bookingResetBtn');

  const nameInput = document.getElementById('bookingName');
  const carInput = document.getElementById('bookingCar');
  const phoneInput = document.getElementById('bookingPhone');
  const issueInput = document.getElementById('bookingIssue');
  const submitBtn = document.getElementById('bookingSubmitBtn');

  if (!modal || !form) return;

  const showForm = () => {
    formWrap?.classList.remove('modal-hidden');
    successWrap?.classList.add('modal-hidden');
  };

  const openModal = (issue = '') => {
    showForm();
    if (issueInput && issue) {
      issueInput.value = issue;
    }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
      if (nameInput && !nameInput.value) {
        nameInput.focus();
      } else if (phoneInput) {
        phoneInput.focus();
      }
    }, 150);
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  openModalHandler = openModal;

  triggers.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(btn.getAttribute('data-issue') || '');
    });
  });

  closeBtns.forEach((btn) => btn.addEventListener('click', closeModal));
  backdrop?.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  // Russian phone formatter (+7 (995) 692-12-69)
  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      let digits = phoneInput.value.replace(/\D/g, '');
      if (digits.startsWith('8')) digits = '7' + digits.slice(1);
      if (digits.length > 0 && !digits.startsWith('7')) digits = '7' + digits;
      digits = digits.slice(0, 11);

      let out = '';
      if (digits.length > 0) out = '+7';
      if (digits.length > 1) out += ` (${digits.slice(1, 4)}`;
      if (digits.length >= 4) out += ')';
      if (digits.length > 4) out += ` ${digits.slice(4, 7)}`;
      if (digits.length > 7) out += `-${digits.slice(7, 9)}`;
      if (digits.length > 9) out += `-${digits.slice(9, 11)}`;
      phoneInput.value = out;
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const prevText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Отправляем заявку...';
    }

    setTimeout(() => {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = prevText;
      }

      const name = (nameInput?.value || '').trim();
      const car = (carInput?.value || '').trim() || 'Не указана';
      const phone = (phoneInput?.value || '').trim();
      const issue = (issueInput?.value || '').trim() || 'Диагностика автомобиля';

      if (successDetails) {
        successDetails.innerHTML = `
          <div class="success-row">
            <span>Клиент</span>
            <strong>${escapeHtml(name)}</strong>
          </div>
          <div class="success-row">
            <span>Автомобиль</span>
            <strong>${escapeHtml(car)}</strong>
          </div>
          <div class="success-row">
            <span>Телефон</span>
            <strong>${escapeHtml(phone)}</strong>
          </div>
          <div class="success-row">
            <span>Обращение</span>
            <strong style="color:#ff9f54;">${escapeHtml(issue)}</strong>
          </div>
        `;
      }

      formWrap?.classList.add('modal-hidden');
      successWrap?.classList.remove('modal-hidden');
    }, 450);
  });

  resetBtn?.addEventListener('click', () => {
    form.reset();
    showForm();
    closeModal();
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
