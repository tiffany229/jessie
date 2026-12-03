/**
 * JESSIE TYLER — TYSONS CORNER, VA
 * Interactive Rate Selection, Mobile Nav, Screening Switcher,
 * Strict Input Validation & Web3Forms Submission
 */

document.addEventListener('DOMContentLoaded', () => {
  /* --------------------------------------------------------------------------
     01. MOBILE NAVIGATION
     -------------------------------------------------------------------------- */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const siteNav = document.getElementById('site-nav');

  if (mobileMenuBtn && siteNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isExpanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', String(!isExpanded));
      mobileMenuBtn.classList.toggle('active');
      siteNav.classList.toggle('open');
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenuBtn.classList.remove('active');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        siteNav.classList.remove('open');
      });
    });
  }

  /* --------------------------------------------------------------------------
     02. INTERACTIVE RATE CARD -> FORM PRE-FILL
     -------------------------------------------------------------------------- */
  const durationSelect = document.getElementById('bf-duration');
  const selectRateBtns = document.querySelectorAll('.select-rate-btn');

  selectRateBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selectedRate = btn.getAttribute('data-rate');
      if (durationSelect && selectedRate) {
        durationSelect.value = selectedRate;
        durationSelect.dispatchEvent(new Event('change'));
        durationSelect.classList.remove('field-highlight');
        void durationSelect.offsetWidth;
        durationSelect.classList.add('field-highlight');
      }
    });
  });

  /* --------------------------------------------------------------------------
     03. SCREENING VERIFICATION RADIO SWITCHER
     -------------------------------------------------------------------------- */
  const screeningOptions = document.querySelectorAll('.screening-option');
  const panelsMap = {
    'Companion References': document.getElementById('cond-refs'),
    'Employment / LinkedIn': document.getElementById('cond-prof'),
    'Past Meeting': document.getElementById('cond-past'),
    'Other Verification': document.getElementById('cond-other')
  };

  screeningOptions.forEach((label) => {
    const radio = label.querySelector('input[type="radio"]');
    if (!radio) return;

    radio.addEventListener('change', () => {
      screeningOptions.forEach((opt) => opt.classList.remove('active'));
      label.classList.add('active');

      Object.values(panelsMap).forEach((panel) => {
        if (panel) panel.classList.remove('active');
      });

      const targetPanel = panelsMap[radio.value];
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
    });
  });

  /* --------------------------------------------------------------------------
     04. STRICT VALIDATION & WEB3FORMS SUBMISSION
     -------------------------------------------------------------------------- */
  function escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const form = document.getElementById('main-booking-form');
  const status = document.getElementById('booking-status');
  if (!form || !status) return;

  // Optionally sync Web3Forms key from local .env.local during local development
  fetch('.env.local')
    .then((res) => (res.ok ? res.text() : ''))
    .then((text) => {
      if (!text) return;
      const match = text.match(/WEB3FORMS_ACCESS_KEY=([^\r\n]+)/);
      if (match && match[1]) {
        const keyInput = form.querySelector('input[name="access_key"]');
        if (keyInput) keyInput.value = match[1].trim();
      }
    })
    .catch(() => {});

  const validationRules = [
    {
      id: 'bf-first',
      label: 'First Name',
      validate: (val) => val.trim().length > 0,
      errorMessage: 'First name is required.'
    },
    {
      id: 'bf-last',
      label: 'Last Name',
      validate: (val) => val.trim().length > 0,
      errorMessage: 'Last name is required.'
    },
    {
      id: 'bf-email',
      label: 'Email Address',
      validate: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()),
      errorMessage: (val) =>
        val.trim().length === 0
          ? 'Email address is required.'
          : 'Please enter a valid email address.'
    },
    {
      id: 'bf-phone',
      label: 'Phone Number',
      validate: (val) => val.trim().length >= 7,
      errorMessage: 'Please enter a valid phone number.'
    },
    {
      id: 'bf-date',
      label: 'Preferred Date',
      validate: (val) => val.trim().length > 0,
      errorMessage: 'Please select a preferred date.'
    },
    {
      id: 'bf-time',
      label: 'Preferred Time',
      validate: (val) => val.trim().length > 0,
      errorMessage: 'Please enter a preferred time.'
    },
    {
      id: 'bf-duration',
      label: 'Time Together (Rate)',
      validate: (val) => val.trim().length > 0,
      errorMessage: 'Please select a rate / duration.'
    },
    {
      id: 'bf-location-type',
      label: 'Meeting Type',
      validate: (val) => val.trim().length > 0,
      errorMessage: 'Please select Incall, Outcall, or FMTY.'
    },
    {
      id: 'bf-payment-method',
      label: 'Payment Method',
      validate: (val) => val.trim().length > 0,
      errorMessage: 'Please select your preferred payment method.'
    }
  ];

  // Live error cleanup
  validationRules.forEach((rule) => {
    const el = document.getElementById(rule.id);
    if (!el) return;
    const wrap = el.closest('.field-wrap');

    const clearError = () => {
      if (el.classList.contains('field-error')) {
        el.classList.remove('field-error');
        if (wrap) {
          const errSpan = wrap.querySelector('.field-error-text');
          if (errSpan) errSpan.remove();
        }
      }
      if (!form.querySelector('.field-error') && status.classList.contains('error')) {
        status.style.display = 'none';
        status.className = 'form-status';
        status.innerHTML = '';
      }
    };

    el.addEventListener('input', clearError);
    el.addEventListener('change', clearError);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('booking-submit-btn');
    const originalBtnText = submitBtn ? submitBtn.textContent : 'Submit Confidential Reservation';

    form.querySelectorAll('.field-error-text').forEach((span) => span.remove());
    form.querySelectorAll('.field-error').forEach((input) => input.classList.remove('field-error'));

    const errors = [];
    let firstInvalidEl = null;

    validationRules.forEach((rule) => {
      const el = document.getElementById(rule.id);
      if (!el) return;

      const val = el.value || '';
      if (!rule.validate(val)) {
        el.classList.add('field-error');
        const wrap = el.closest('.field-wrap');
        if (wrap) {
          const errSpan = document.createElement('span');
          errSpan.className = 'field-error-text';
          errSpan.textContent =
            typeof rule.errorMessage === 'function' ? rule.errorMessage(val) : rule.errorMessage;
          wrap.appendChild(errSpan);
        }

        errors.push(rule.label);
        if (!firstInvalidEl) firstInvalidEl = el;
      }
    });

    if (errors.length > 0) {
      status.className = 'form-status error';
      status.style.display = 'block';
      status.innerHTML = `
        <div class="status-error-box">
          <div class="status-error-header">
            <span class="status-error-icon">!</span>
            <span>Please Complete Required Fields</span>
          </div>
          <p class="status-error-text">
            Please fill in: <strong>${errors.join(', ')}</strong>.
          </p>
        </div>
      `;

      if (firstInvalidEl) {
        firstInvalidEl.focus();
        firstInvalidEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting Reservation...';
    }

    status.className = 'form-status';
    status.style.display = 'none';
    status.innerHTML = '';

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData);
    const accessKey = String(payload.access_key || '').trim();

    let delivered = false;
    let errorDetail = '';

    if (!accessKey || accessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
      errorDetail = 'Web3Forms access key is not configured yet. Please set WEB3FORMS_ACCESS_KEY in .env.local or index.html.';
    } else {
      try {
        const response = await fetch(form.action, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        });
        const data = await response.json().catch(() => ({}));
        if (response.ok && data.success) {
          delivered = true;
        } else {
          errorDetail = data.message || 'Unable to submit right now. Please email bookjennifermodel@proton.me directly.';
        }
      } catch {
        errorDetail = 'Network error while transmitting reservation. Please email bookjennifermodel@proton.me directly.';
      }
    }

    if (!delivered) {
      status.className = 'form-status error';
      status.style.display = 'block';
      status.innerHTML = `
        <div class="status-error-box">
          <div class="status-error-header">
            <span class="status-error-icon">!</span>
            <span>Submission Error</span>
          </div>
          <p class="status-error-text">${escapeHTML(errorDetail)}</p>
        </div>
      `;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
      return;
    }

    const guestName = escapeHTML((payload.first_name || 'Guest').trim());
    const chosenRate = escapeHTML((payload.duration || 'Private Appointment').trim());
    const chosenType = escapeHTML((payload.location_type || 'Tysons Corner, VA').trim());

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add('btn-submitted-success');
      submitBtn.textContent = '✓ RESERVATION SUBMITTED';
    }

    status.className = 'form-status success';
    status.style.display = 'block';
    status.innerHTML = `
      <div class="status-success-box">
        <div class="status-check-circle">✓</div>
        <div class="status-header-row">Reservation Request Received</div>
        <p class="status-desc-text">
          Thank you, <strong>${guestName}</strong>. Your inquiry for <strong>${chosenRate}</strong> (${chosenType}) has been transmitted to <a href="mailto:bookjennifermodel@proton.me" style="color:var(--gold-bright);text-decoration:underline;">bookjennifermodel@proton.me</a>.
        </p>
        <div class="status-footer-note">
          Direct Concierge: <a href="mailto:bookjennifermodel@proton.me" style="color:var(--gold-soft);">bookjennifermodel@proton.me</a> • Tysons Corner, VA (Washington D.C. Metro)
        </div>
      </div>
    `;

    const toast = document.getElementById('toast-success');
    if (toast) {
      toast.classList.add('active');
      setTimeout(() => toast.classList.remove('active'), 5500);
    }

    form.reset();

    const defaultRefRadio = form.querySelector('input[name="screening_method"][value="Companion References"]');
    if (defaultRefRadio) {
      defaultRefRadio.checked = true;
      defaultRefRadio.dispatchEvent(new Event('change'));
    }

    status.scrollIntoView({ behavior: 'smooth', block: 'center' });

    setTimeout(() => {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('btn-submitted-success');
        submitBtn.textContent = originalBtnText;
      }
    }, 5500);
  });
});
