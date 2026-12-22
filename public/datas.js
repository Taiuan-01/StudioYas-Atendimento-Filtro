import { api, todayISO } from '/shared.js';
import { calendar } from '/calendar.js';
const root=document.querySelector('#dates-calendar'), message=document.querySelector('#dates-message');
try {
  const {dates}=await api('/api/dates');
  function show(date) {
    if(!date) { message.textContent='Selecione um dia para consultar.'; return; }
    const label=date.split('-').reverse().join('/');
    message.textContent=dates.includes(date)?'Há agendamento em '+label+'.':'Nenhum agendamento em '+label+'.';
  }
  const today=todayISO(), min=dates.length && dates[0]<today ? dates[0].slice(0,4)+'-01-01' : today;
  calendar(root,{value:today,marked:dates,onChange:show,min});
  show(todayISO());
} catch(err) { message.textContent=err.message; }
