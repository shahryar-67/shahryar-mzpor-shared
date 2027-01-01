const $ = (selector) => document.querySelector(selector);
const form = $('#bookingForm');
const serviceNames = {
  hair: 'کوتاهی و استایل مو',
  beard: 'اصلاح و فرم‌دهی ریش',
  combo: 'پکیج کامل مو و ریش'
};
const dateInput = $('#visitDate');
const toIso = (date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
const today = new Date();
dateInput.min = toIso(today);
const maxDate = new Date(today);
maxDate.setDate(maxDate.getDate() + 30);
dateInput.max = toIso(maxDate);

$('.menu-toggle').addEventListener('click', () => {
  const nav = $('.main-nav');
  const isOpen = nav.classList.toggle('is-open');
  $('.menu-toggle').setAttribute('aria-expanded', String(isOpen));
});
document.querySelectorAll('.main-nav a').forEach(link => link.addEventListener('click', () => {
  $('.main-nav').classList.remove('is-open');
  $('.menu-toggle').setAttribute('aria-expanded', 'false');
}));
document.querySelectorAll('.service-select').forEach(button => button.addEventListener('click', () => {
  $('#serviceSelect').value = button.dataset.service;
  $('#booking').scrollIntoView({behavior: 'smooth', block: 'start'});
  $('#serviceSelect').focus({preventScroll: true});
}));

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const date = new Date(`${data.get('date')}T12:00:00`);
  const prettyDate = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {weekday:'long', day:'numeric', month:'long'}).format(date);
  const name = String(data.get('name')).trim();
  const ticket = `HJ-${Math.random().toString(36).slice(2,7).toUpperCase()}`;
  $('#toast').textContent = `پیش‌نمایش درخواست برای ${name}: ${serviceNames[data.get('service')]}، ${prettyDate} ساعت ${data.get('time')} · کد ${ticket}`;
  $('#toast').classList.add('is-visible');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => $('#toast').classList.remove('is-visible'), 7500);
  form.reset();
  dateInput.min = toIso(new Date());
});
