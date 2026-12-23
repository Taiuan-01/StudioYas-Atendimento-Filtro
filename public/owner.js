import { icon, hydrateIcons, money, escapeHTML as esc, api, dateLabel } from '/shared.js';
import { calendar } from '/calendar.js';
hydrateIcons();
const login=document.querySelector('#login-panel'), dashboard=document.querySelector('#dashboard');
let state, selectedDay='', dateOverrides={};
const names={postica:'Postiça Realista',banho:'Banho em Gel',molde:'Molde F1',tips:'Gel na Tips',esmaltacao:'Esmaltação em Gel','m-banho':'Manutenção · Banho em Gel','m-molde':'Manutenção · Molde F1','m-tips':'Manutenção · Gel na Tips',remocao:'Remoção',reposicao:'Reposição de unha',encapsulada:'Unha encapsulada'};
const statusNames={confirmado:'Confirmado',concluido:'Concluído',cancelado:'Cancelado'};
function feedbackLink(a) {
  const digits=String(a.phone).replace(/\D/g,'');
  const phone=digits.length<=11?'55'+digits:digits;
  const link=location.origin+'/avaliacao.html?id='+encodeURIComponent(a.id);
  const message='Olá! Obrigada pela visita ao Studio Yasmim Nails. Você pode avaliar seu atendimento aqui? '+link;
  return 'https://wa.me/'+phone+'?text='+encodeURIComponent(message);
}
function whatsappPhone(phone) {
  const digits=String(phone).replace(/\D/g,'');
  return digits.length<=11?'55'+digits:digits;
}
const rescheduleDialog=document.querySelector('#reschedule-dialog');
let editing=null, editDate='', editTime='', slotRequest=0;
document.querySelector('#close-reschedule').onclick=()=>rescheduleDialog.close();
async function loadEditTimes() {
  const area=document.querySelector('#reschedule-times'), save=document.querySelector('#save-reschedule');
  const request=++slotRequest;
  editTime=''; save.disabled=true; area.textContent=editDate?'Consultando horários…':'Selecione uma data.';
  if(!editDate || !editing) return;
  try {
    const result=await api('/api/owner/slots?id='+encodeURIComponent(editing.id)+'&date='+encodeURIComponent(editDate));
    if(request!==slotRequest) return;
    area.innerHTML=result.times.length ? result.times.map(t=>'<button type="button" class="time-btn" data-time="'+t+'">'+t+'</button>').join('') : '<span class="muted">Sem horários nesta data.</span>';
    area.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>{
      editTime=b.dataset.time; area.querySelectorAll('button').forEach(x=>x.classList.toggle('selected',x===b)); save.disabled=false;
    });
  } catch(err) { if(request===slotRequest) area.textContent=err.message; }
}
function openReschedule(id) {
  editing=state.appointments.find(a=>a.id===id);
  if(!editing) return;
  editDate=editing.date>=state.today ? editing.date : state.today;
  document.querySelector('#reschedule-error').textContent='';
  calendar(document.querySelector('#reschedule-calendar'),{value:editDate,onChange:d=>{editDate=d;loadEditTimes();}});
  rescheduleDialog.showModal(); loadEditTimes();
}
document.querySelector('#save-reschedule').onclick=async()=>{
  const save=document.querySelector('#save-reschedule'), error=document.querySelector('#reschedule-error');
  if(!editing || !editDate || !editTime) return;
  save.disabled=true; error.textContent='';
  try {
    await api('/api/owner/reschedule',{id:editing.id,date:editDate,time:editTime});
    rescheduleDialog.close(); await refresh();
  } catch(err) { error.textContent=err.message; save.disabled=false; }
};
async function refresh() {
  state=await api('/api/owner');
  login.hidden=true; dashboard.hidden=false;
  drawOwnerCalendar(); render(); fillHours();
}
function drawOwnerCalendar() {
  const marked=[...new Set(state.appointments.map(a=>a.date))];
  const blocked=state.hours.blocked;
  const earliest=[state.today,...marked,...blocked].sort()[0];
  const min=earliest.slice(0,7)+'-01';
  calendar(document.querySelector('#owner-calendar'),{
    value:selectedDay || state.today, min, marked, blocked,
    onChange:date=>{ selectedDay=date; render(); }
  });
}
function updateDayLabel() {
  document.querySelector('#selected-day').textContent=selectedDay ? 'Atendimentos em '+dateLabel(selectedDay) : 'Exibindo a lista conforme o filtro abaixo.';
  document.querySelector('#clear-day').hidden=!selectedDay;
}
document.querySelector('#clear-day').onclick=()=>{ selectedDay=''; drawOwnerCalendar(); render(); };
function render() {
  updateDayLabel();
  const active=state.appointments.filter(a=>a.status==='confirmado');
  const today=active.filter(a=>a.date===state.today);
  const future=active.filter(a=>a.date>=state.today);
  document.querySelector('#stats').innerHTML=[
    ['Hoje',today.length],['Próximos',future.length],['Concluídos',state.appointments.filter(a=>a.status==='concluido').length]
  ].map(([label,n])=>'<div class="stat"><span>'+label+'</span><strong>'+n+'</strong></div>').join('');
  const filter=document.querySelector('#filter').value;
  const rows=state.appointments.filter(a=>(!selectedDay || a.date===selectedDay) && (filter==='all' || (filter==='today' && a.date===state.today) ||
    (filter==='upcoming' && a.date>=state.today && a.status==='confirmado') || (filter==='cancelado' && a.status==='cancelado') || (filter==='concluido' && a.status==='concluido')))
    .sort((a,b)=>(Date.parse(b.created)||0)-(Date.parse(a.created)||0) ||
      (a.date+' '+a.time).localeCompare(b.date+' '+b.time));
  const list=document.querySelector('#appointments');
  list.innerHTML=rows.length ? rows.map(a=>'<article class="appointment"><div class="appointment-date"><strong>'+esc(a.time)+'</strong><span>'+esc(dateLabel(a.date))+'</span></div>'+
    '<div class="appointment-info"><h3>'+esc(a.name)+'</h3><p>'+esc(names[a.service]||a.service)+' · '+money(a.price)+'</p><p>'+esc(a.phone)+'</p>'+
    (a.notes?'<p>Obs. '+esc(a.notes)+'</p>':'')+
    (a.rating!=null?'<p>Avaliação '+a.rating+'/5 · Recomenda: '+(a.recommends?'Sim':'Não')+'</p>':'')+'</div><div class="appointment-actions"><span class="status '+a.status+'">'+statusNames[a.status]+'</span>'+
    (a.status==='concluido' && a.rating==null?'<a class="owner-link" target="_blank" rel="noopener" href="'+esc(feedbackLink(a))+'">Enviar avaliação</a>':'')+
    '<a class="owner-link" target="_blank" rel="noopener" href="https://wa.me/'+whatsappPhone(a.phone)+'">WhatsApp</a>'+
    (a.status==='confirmado'?'<button data-edit="'+a.id+'">Alterar dia</button><button data-status="concluido" data-id="'+a.id+'">Concluir</button><button data-status="cancelado" data-id="'+a.id+'">Cancelar agendamento</button>':'')+
    (a.status==='cancelado'?'<button data-status="arquivar" data-id="'+a.id+'">Remover da lista</button>':'')+'</div></article>').join('')
    : '<div class="empty-state">'+icon('calendar')+'<h3>Nenhum agendamento</h3><p>Os horários reservados aparecerão aqui.</p></div>';
  list.querySelectorAll('[data-status]').forEach(b=>b.onclick=async()=>{
    if (b.dataset.status==='cancelado' && !confirm('Cancelar este agendamento e liberar o horário?')) return;
    if (b.dataset.status==='arquivar' && !confirm('Retirar este agendamento cancelado da lista?')) return;
    b.disabled=true;
    try { await api('/api/owner/status',{id:b.dataset.id,status:b.dataset.status}); await refresh(); }
    catch(err) { alert(err.message); b.disabled=false; }
  });
  list.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openReschedule(b.dataset.edit));
}
function fillHours() {
  const h=state.hours, form=document.querySelector('#hours-form');
  dateOverrides={...(h.byDate || {})}; renderOverrides();
  const days=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  document.querySelector('#days').innerHTML=days.map((d,i)=>'<label><input type="checkbox" name="day" value="'+i+'" '+(h.days.includes(i)?'checked':'')+'> '+d+'</label>').join('');
  form.elements.open.value=h.open; form.elements.close.value=h.close; form.elements.blocked.value=h.blocked.join('\n');
}
function renderOverrides() {
  const area=document.querySelector('#overrides');
  area.innerHTML=Object.entries(dateOverrides).sort(([a],[b])=>a.localeCompare(b)).map(([date,times])=>
    '<div class="choose-row"><span>'+esc(dateLabel(date))+' · '+esc(times.length?times.join(', '):'Fechado')+'</span>'+
    '<button type="button" data-remove-override="'+esc(date)+'">Remover exceção</button></div>').join('');
  area.querySelectorAll('[data-remove-override]').forEach(b=>b.onclick=()=>{delete dateOverrides[b.dataset.removeOverride];renderOverrides();});
}
function threeTimes(first) {
  const [hour,minute]=first.split(':').map(Number);
  return [0,4,8].map(offset=>String(hour+offset).padStart(2,'0')+':'+String(minute).padStart(2,'0'));
}
document.querySelector('#add-override').onclick=()=>{
  const date=document.querySelector('#override-date').value, input=document.querySelector('#override-times');
  const first=input.value;
  const error=document.querySelector('#override-error');
  if(!date || date>'2028-12-31' || (first && (!/^([01]\d|2[0-3]):[0-5]\d$/.test(first) || first>'14:00'))) {
    error.textContent='Informe uma data e um primeiro horário até 14:00.'; return;
  }
  error.textContent=''; dateOverrides[date]=first?threeTimes(first):[]; input.value='';
  document.querySelector('#override-date').value=''; renderOverrides();
};
document.querySelector('#filter').onchange=render;
document.querySelector('#login-form').onsubmit=async e=>{
  e.preventDefault(); const form=e.currentTarget, error=form.querySelector('.form-error'); error.textContent='';
  try { await api('/api/login',Object.fromEntries(new FormData(form))); form.reset(); await refresh(); }
  catch(err) { error.textContent=err.message; }
};
document.querySelector('#logout').onclick=async()=>{
  try { await api('/api/logout',{}); dashboard.hidden=true; login.hidden=false; state=null; }
  catch(err) { alert(err.message); }
};
document.querySelector('#hours-form').onsubmit=async e=>{
  e.preventDefault(); const form=e.currentTarget, data=new FormData(form), error=form.querySelector('.form-error');
  error.textContent='';
  try {
    await api('/api/owner/hours',{days:data.getAll('day').map(Number),open:data.get('open'),close:data.get('close'),blocked:String(data.get('blocked')).split(/\s+/).filter(Boolean),byDate:dateOverrides});
    await refresh(); error.textContent='Horários salvos.';
  } catch(err) { error.textContent=err.message; }
};
try { await refresh(); } catch { login.hidden=false; dashboard.hidden=true; }
