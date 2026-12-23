import { todayISO } from '/shared.js';
const last='2028-12-31';
const iso=(y,m,d)=>y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
export function calendar(root,{value,onChange,marked=[],blocked=[],min=todayISO()}) {
  const first=min;
  let selected=value || first;
  let [year,month]=selected.split('-').map(Number); month--;
  const minMonth=first.slice(0,7), maxMonth=last.slice(0,7);
  function draw() {
    if(first>last) { root.textContent='O período de agendamento terminou.'; return; }
    const current=iso(year,month,1).slice(0,7);
    const offset=new Date(year,month,1).getDay(), total=new Date(year,month+1,0).getDate();
    const days=['D','S','T','Q','Q','S','S'].map(d=>'<span class="cal-week">'+d+'</span>').join('');
    const blanks='<span></span>'.repeat(offset);
    const cells=Array.from({length:total},(_,i)=>{
      const date=iso(year,month,i+1);
      return '<button type="button" class="cal-day '+(date===selected?'chosen ':'')+(blocked.includes(date)?'has-blocked ':((marked.includes(date)?'has-booking':'')))+'" data-date="'+date+'" aria-label="'+date.split('-').reverse().join('/')+(marked.includes(date)?', com agendamento':'')+'" aria-pressed="'+(date===selected)+'" '+(date<first || date>last?'disabled':'')+'>'+ (i+1)+'</button>';
    }).join('');
    const years=Array.from({length:2028-Number(first.slice(0,4))+1},(_,i)=>Number(first.slice(0,4))+i)
      .map(y=>'<option '+(y===year?'selected':'')+'>'+y+'</option>').join('');
    const months=Array.from({length:12},(_,m)=>{
      const key=iso(year,m,1).slice(0,7);
      return '<option value="'+m+'" '+(m===month?'selected':'')+' '+(key<minMonth || key>maxMonth?'disabled':'')+'>'+new Date(year,m,1).toLocaleDateString('pt-BR',{month:'short'})+'</option>';
    }).join('');
    root.innerHTML='<div class="compact-cal"><div class="cal-head"><button type="button" data-move="-1" aria-label="Mês anterior" '+(current<=minMonth?'disabled':'')+'>‹</button>'+
      '<select data-month aria-label="Mês">'+months+'</select><select data-year aria-label="Ano">'+years+'</select><button type="button" data-move="1" aria-label="Próximo mês" '+(current>=maxMonth?'disabled':'')+'>›</button></div>'+
      '<div class="cal-grid">'+days+blanks+cells+'</div></div>';
    root.querySelector('[data-month]').onchange=e=>{month=Number(e.target.value);selected='';onChange('');draw();};
    root.querySelector('[data-year]').onchange=e=>{
      year=Number(e.target.value);
      if(year===Number(first.slice(0,4))) month=Math.max(month,Number(first.slice(5,7))-1);
      selected=''; onChange(''); draw();
    };
    root.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{
      const d=new Date(year,month+Number(b.dataset.move),1);
      year=d.getFullYear(); month=d.getMonth(); selected=''; onChange(''); draw();
    });
    root.querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>{
      selected=b.dataset.date; onChange(selected); draw(); root.querySelector('[data-date="'+selected+'"]')?.focus();
    });
  }
  draw();
}
