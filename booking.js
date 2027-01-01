const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const services = {
  hair: { title: 'کوتاهی و استایل مو', duration: '۴۵ دقیقه', price: 280000 },
  beard: { title: 'اصلاح و فرم‌دهی ریش', duration: '۳۰ دقیقه', price: 180000 },
  combo: { title: 'پکیج کامل مو و ریش', duration: '۷۵ دقیقه', price: 420000 }
};
const slots = ['۱۰:۰۰', '۱۱:۳۰', '۱۳:۰۰', '۱۴:۳۰', '۱۶:۰۰', '۱۷:۳۰', '۱۹:۰۰'];
const state = { step: 1, service: '', date: '', time: '', window: 0 };
const form = $('#bookingWizard');
const faDate = (date, options) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', options).format(date);
const iso = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const today = new Date();
const initialService = new URLSearchParams(location.search).get('service');
if (services[initialService]) {
  state.service = initialService;
  const radio = form.querySelector(`input[name="service"][value="${initialService}"]`);
  if (radio) radio.checked = true;
}

function renderDates() {
  const list = $('#dateList');
  list.replaceChildren();
  const first = new Date(today);
  first.setHours(12, 0, 0, 0);
  first.setDate(first.getDate() + state.window);
  const last = new Date(today);
  last.setDate(last.getDate() + 23);
  $('#datePrev').disabled = state.window === 0;
  $('#dateNext').disabled = first >= last;
  $('#calendarMonth').textContent = faDate(first, { month: 'long', year: 'numeric' });
  for (let i = 0; i < 10; i++) {
    const date = new Date(first);
    date.setDate(first.getDate() + i);
    if (date > last) break;
    const key = iso(date);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `date-option${state.date === key ? ' is-selected' : ''}`;
    button.setAttribute('aria-pressed', String(state.date === key));
    button.innerHTML = `<small>${faDate(date, { weekday: 'short' })}</small><strong>${faDate(date, { day: 'numeric' })}</strong><span>${date.toLocaleDateString('fa-IR-u-ca-persian', { month: 'short' })}</span>`;
    button.addEventListener('click', () => {
      state.date = key;
      state.time = '';
      renderDates();
      renderSlots();
      updateSummary();
    });
    list.append(button);
  }
  if (!state.date || state.date < iso(first) || state.date > iso(last)) {
    const firstOption = list.querySelector('.date-option');
    if (firstOption) firstOption.click();
  }
}

function renderSlots() {
  const list = $('#slotList');
  list.replaceChildren();
  const date = new Date(`${state.date}T12:00:00`);
  const seed = Number(state.date.replaceAll('-', '')) || 0;
  slots.forEach((time, index) => {
    const available = ((seed + index * 7) % 5) !== 0 && !(index === 6 && date.getDay() === 4);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `time-option${state.time === time ? ' is-selected' : ''}`;
    button.textContent = time;
    button.disabled = !available;
    button.setAttribute('aria-pressed', String(state.time === time));
    button.addEventListener('click', () => {
      state.time = time;
      renderSlots();
      updateSummary();
    });
    list.append(button);
  });
}

function updateSummary() {
  const service = services[state.service];
  $('#summaryEmpty').hidden = Boolean(service);
  $('#summaryData').hidden = !service;
  if (!service) return;
  $('#sumService').textContent = service.title;
  $('#sumDuration').textContent = service.duration;
  $('#sumPrice').textContent = `${service.price.toLocaleString('fa-IR')} تومان`;
  $('#sumDate').textContent = state.date && state.time
    ? `${faDate(new Date(`${state.date}T12:00:00`), { weekday: 'long', day: 'numeric', month: 'long' })} · ${state.time}`
    : 'انتخاب نشده';
}

function showStep(step) {
  state.step = step;
  $$('.wizard-panel').forEach(panel => {
    const active = Number(panel.dataset.step) === step;
    panel.hidden = !active;
    panel.classList.toggle('is-active', active);
  });
  $$('.progress-step').forEach(item => {
    const index = Number(item.dataset.progress);
    item.classList.toggle('is-active', index === step);
    item.classList.toggle('is-complete', index < step);
  });
  if (step === 4) renderReview('#reviewCard');
  window.scrollTo({ top: $('.booking-shell').offsetTop - 94, behavior: 'smooth' });
}

function renderReview(target) {
  const service = services[state.service];
  const data = new FormData(form);
  const date = new Date(`${state.date}T12:00:00`);
  const rows = [
    ['خدمت', service.title, 'service'],
    ['روز مراجعه', faDate(date, { weekday: 'long', day: 'numeric', month: 'long' }), 'date'],
    ['ساعت', state.time, 'date'],
    ['نام مراجعه‌کننده', String(data.get('name')).trim(), 'details'],
    ['شماره تماس', String(data.get('phone')).trim(), 'details']
  ];
  if (String(data.get('note')).trim()) rows.push(['توضیح', String(data.get('note')).trim(), 'details']);
  $(target).innerHTML = `${rows.map(([label, value, edit]) => `<div class="review-row"><span>${label}</span><strong>${escapeHtml(value)}</strong><button type="button" data-edit="${edit}" aria-label="ویرایش ${label}">ویرایش</button></div>`).join('')}<div class="review-row review-price"><span>مبلغ</span><strong>${service.price.toLocaleString('fa-IR')} تومان</strong><span>${service.duration}</span></div>`;
  $$( `${target} [data-edit]`).forEach(button => button.addEventListener('click', () => showStep(({service:1,date:2,details:3})[button.dataset.edit])));
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
}

function validateStep() {
  const panel = $(`.wizard-panel[data-step="${state.step}"]`);
  const error = panel.querySelector('.step-error');
  error.textContent = '';
  if (state.step === 1 && !state.service) error.textContent = 'برای ادامه یک خدمت انتخاب کن.';
  if (state.step === 2 && (!state.date || !state.time)) error.textContent = 'روز و ساعت مراجعه را انتخاب کن.';
  if (state.step === 3) {
    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.replace(/[^\d۰-۹٠-٩]/g, '').replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
    if (name.length < 2) error.textContent = 'نام و نام خانوادگی را وارد کن.';
    else if (phone.length < 10 || phone.length > 13) error.textContent = 'شمارهٔ موبایل را درست وارد کن.';
  }
  return !error.textContent;
}

$$('.next-step').forEach(button => button.addEventListener('click', () => {
  if (validateStep()) showStep(state.step + 1);
}));
$$('.previous-step').forEach(button => button.addEventListener('click', () => showStep(state.step - 1)));
form.querySelectorAll('input[name="service"]').forEach(input => input.addEventListener('change', () => {
  state.service = input.value;
  updateSummary();
}));
$('#datePrev').addEventListener('click', () => { state.window = Math.max(0, state.window - 7); renderDates(); renderSlots(); });
$('#dateNext').addEventListener('click', () => { state.window = Math.min(14, state.window + 7); renderDates(); renderSlots(); });
$('#confirmBooking').addEventListener('click', () => {
  renderReview('#successCard');
  $('#successName').textContent = form.elements.name.value.trim();
  showStep(5);
});
$('#restartBooking').addEventListener('click', () => {
  form.reset();
  state.service = '';
  state.date = '';
  state.time = '';
  state.window = 0;
  updateSummary();
  renderDates();
  renderSlots();
  showStep(1);
});
renderDates();
renderSlots();
updateSummary();
