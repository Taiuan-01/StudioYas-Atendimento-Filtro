export const services = [
  { id:'postica', name:'Postiça Realista', category:'Serviços', price:35, duration:60, icon:'almond', description:'Alongamento com acabamento natural.' },
  { id:'banho', name:'Banho em Gel', category:'Serviços', price:40, duration:60, icon:'drop', description:'Proteção e brilho para as unhas naturais.' },
  { id:'molde', name:'Molde F1', category:'Serviços', price:60, duration:120, icon:'sparkle', description:'Alongamento moldado com formato delicado.' },
  { id:'tips', name:'Gel na Tips', category:'Serviços', price:65, duration:120, icon:'flower', description:'Alongamento em gel com acabamento brilhante.' },
  { id:'esmaltacao', name:'Esmaltação em Gel', category:'Serviços', price:25, duration:45, icon:'brush', description:'Cor intensa e acabamento duradouro.' },
  { id:'m-banho', name:'Banho em Gel', category:'Manutenção', price:35, duration:60, icon:'drop', description:'Manutenção do banho em gel.' },
  { id:'m-molde', name:'Molde F1', category:'Manutenção', price:50, duration:90, icon:'sparkle', description:'Manutenção do alongamento em molde F1.' },
  { id:'m-tips', name:'Gel na Tips', category:'Manutenção', price:55, duration:90, icon:'flower', description:'Manutenção do alongamento em tips.' },
  { id:'remocao', name:'Remoção', category:'Extras', price:30, duration:45, icon:'brush', description:'Remoção cuidadosa do alongamento.' },
  { id:'reposicao', name:'Reposição de unha', category:'Extras', price:5, duration:30, icon:'almond', description:'Reposição de uma unha.' },
  { id:'encapsulada', name:'Unha encapsulada', category:'Extras', price:3, duration:30, icon:'sparkle', description:'Valor por unidade.' }
];
export const defaultHours = {days:[1,2,3,4,5,6],open:'09:00',close:'18:00',blocked:[]};
export const minutes = t => Number(t.slice(0,2))*60+Number(t.slice(3,5));
export const clock = n => String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
export const validTime = t => typeof t==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
export const validDate = d => typeof d==='string' && /^\d{4}-\d{2}-\d{2}$/.test(d) &&
  !Number.isNaN(Date.parse(d+'T12:00:00Z')) && new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
export function studioNow() {
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',
    year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
  return {date:parts.year+'-'+parts.month+'-'+parts.day,minute:Number(parts.hour)*60+Number(parts.minute)};
}
export function slots(date,service,hours,busy,now=studioNow()) {
  if (!validDate(date) || !service || date<now.date || date>'2028-12-31') return [];
  const override=hours.byDate?.[date];
  if (hours.blocked.includes(date) || (!override && !hours.days.includes(new Date(date+'T12:00:00Z').getUTCDay()))) return [];
  const result=[];
  const first=override ? (override.length ? Math.min(...override.map(minutes)) : null) : minutes(hours.open);
  const starts=first===null ? [] : [first,first+240,first+480];
  for(const m of starts) {
    if(m+service.duration>1440) continue;
    if(date===now.date && m<=now.minute) continue;
    if(!busy.some(b=>m<minutes(b.time)+b.duration && m+service.duration>minutes(b.time))) result.push(clock(m));
  }
  return result;
}
