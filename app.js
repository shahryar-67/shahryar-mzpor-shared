const $ = (s) => document.querySelector(s);
const grid = $('#seatGrid');
const busySeats = new Set(['A2','B2','C4']);
let selectedSeat = '';
let selectedDate = '';
let selectedTime = '';
let stage = 1;
const persianDigits = value => String(value).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const rows = ['A','B','C'];
rows.forEach(row => { for(let n=1;n<=5;n++){
  const id = `${row}${n}`;
  const button = document.createElement('button');
  button.className = `seat${busySeats.has(id)?' busy':''}`;
  button.type='button'; button.setAttribute('aria-label', `صندلی ${id}${busySeats.has(id)?' رزرو شده':' آزاد'}`);
  button.disabled = busySeats.has(id);
  button.innerHTML = `<span class="seat-visual"></span><span class="seat-label">${id}</span>`;
  button.addEventListener('click',()=>{selectedSeat=id;document.querySelectorAll('.seat').forEach(x=>x.classList.remove('selected'));button.classList.add('selected');$('#sumSeat').textContent=id;$('#sumSeat').classList.remove('muted');$('#nextBtn').disabled=false;toast(`صندلی ${id} برای تو انتخاب شد.`)});
  grid.append(button);
}});
function toast(message){const node=$('#toast');node.textContent=message;node.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>node.classList.remove('show'),2300)}
function setStage(value){stage=value;document.querySelectorAll('.step').forEach(el=>{const n=Number(el.dataset.step);el.classList.toggle('active',n===stage);el.classList.toggle('done',n<stage)});const panel=$('.selection-panel');
 if(stage===1){$('#panelTitle').textContent='صندلی‌تو انتخاب کن';$('#panelSubtitle').textContent='روی یکی از صندلی‌های سبز کلیک کن تا مال تو بشه.';grid.style.display='grid';$('.salon-top').style.display='flex';$('.salon-bottom').style.display='flex';$('.legend').style.display='flex';$('#nextBtn').textContent='انتخاب زمان ←';$('#nextBtn').disabled=!selectedSeat;document.querySelector('.date-area')?.remove();}
 if(stage===2){$('#panelTitle').textContent='روز و ساعت مراجعه رو انتخاب کن';$('#panelSubtitle').textContent='یه زمان مناسب انتخاب کن؛ برنامه‌ات رو خودت بچین.';grid.style.display='none';$('.salon-top').style.display='none';$('.salon-bottom').style.display='none';$('.legend').style.display='none';let area=document.querySelector('.date-area');if(!area){area=document.createElement('div');area.className='date-area';area.innerHTML='<div class="date-label">انتخاب روز مراجعه</div><div class="date-list"></div><div class="date-label">انتخاب ساعت</div><div class="time-list"></div>';$('.salon').append(area);area.classList.add('show');const dateLabels=Array.from({length:5},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);const date=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{weekday:'long',day:'numeric',month:'long'}).format(d);return {label:i===0?'امروز':i===1?'فردا':date.split(' ')[0],date}});dateLabels.forEach(({label,date})=>{const b=document.createElement('button');b.className='date-chip';b.innerHTML=`${label}<small>${date}</small>`;b.onclick=()=>{selectedDate=`${d} ${days[i]}`;document.querySelectorAll('.date-chip').forEach(x=>x.classList.remove('picked'));b.classList.add('picked');$('#sumTime').textContent=selectedDate+(selectedTime?' · '+selectedTime:'');$('#sumTime').classList.remove('muted');$('#nextBtn').disabled=!selectedTime};area.querySelector('.date-list').append(b)});['۱۰:۰۰','۱۱:۳۰','۱۳:۰۰','۱۴:۳۰','۱۶:۰۰','۱۷:۳۰'].forEach((t,i)=>{const b=document.createElement('button');b.className='time-chip'+(i===1?' disabled':'');b.textContent=t;b.disabled=i===1;b.onclick=()=>{selectedTime=t;document.querySelectorAll('.time-chip').forEach(x=>x.classList.remove('picked'));b.classList.add('picked');$('#sumTime').textContent=(selectedDate||'تاریخ انتخاب نشده')+' · '+t;$('#sumTime').classList.remove('muted');$('#nextBtn').disabled=!selectedDate};area.querySelector('.time-list').append(b)});}else area.classList.add('show');$('#nextBtn').textContent='ادامه و تأیید ←';$('#nextBtn').disabled=!(selectedDate&&selectedTime)}
 if(stage===3){$('#panelTitle').textContent='یه نگاه آخر بنداز';$('#panelSubtitle').textContent='صندلی و زمان انتخابی رو بررسی و رزرو رو ثبت کن.';grid.style.display='none';$('.salon-top').style.display='none';$('.salon-bottom').style.display='none';$('.legend').style.display='none';const area=document.querySelector('.date-area');if(area){area.classList.add('show');area.style.opacity='.7';area.style.pointerEvents='none'}$('#nextBtn').textContent='برگشت به زمان';$('#nextBtn').disabled=false;$('#confirmBtn').disabled=false;}}
$('#nextBtn').onclick=()=>{if(stage===1&&selectedSeat)setStage(2);else if(stage===2&&selectedDate&&selectedTime)setStage(3);else if(stage===3)setStage(2)};
$('#backBtn').onclick=()=>setStage(Math.max(1,stage-1));
$('#confirmBtn').onclick=()=>{if(!(selectedSeat&&selectedDate&&selectedTime))return;$('#successText').textContent=`صندلی ${selectedSeat} · ${selectedDate} · ساعت ${selectedTime} — منتظرتیم!` ;$('#ticketCode').textContent='HJ-'+Math.random().toString(36).slice(2,7).toUpperCase();$('#modal').classList.add('open');$('#modal').setAttribute('aria-hidden','false')};
function closeModal(){$('#modal').classList.remove('open');$('#modal').setAttribute('aria-hidden','true')};$('#modalClose').onclick=closeModal;$('#doneBtn').onclick=closeModal;$('#modal').onclick=e=>{if(e.target===$('#modal'))closeModal()};$('#closeBanner').onclick=()=>$('.announcement').remove();$('.menu-toggle').onclick=()=>document.querySelector('.topbar nav').classList.toggle('open');document.querySelectorAll('.topbar nav a').forEach(a=>a.onclick=()=>document.querySelector('.topbar nav').classList.remove('open'));
