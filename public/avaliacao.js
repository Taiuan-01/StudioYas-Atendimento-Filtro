import { api } from '/shared.js';
const id=new URLSearchParams(location.search).get('id') || '';
const form=document.querySelector('#feedback-form'), message=document.querySelector('#feedback-message');
document.querySelector('#ratings').innerHTML=Array.from({length:6},(_,n)=>'<label><input type="radio" name="rating" value="'+n+'" required><span>'+n+'</span></label>').join('');
try {
  const state=await api('/api/feedback?id='+encodeURIComponent(id));
  if(state.submitted) message.textContent='Sua avaliação já foi enviada. Obrigada!';
  else { message.textContent='Conte para nós como foi sua experiência.'; form.hidden=false; }
} catch(err) { message.textContent=err.message; }
form.onsubmit=async e=>{
  e.preventDefault();
  const data=new FormData(form), button=form.querySelector('button'), error=form.querySelector('.form-error');
  button.disabled=true; error.textContent='';
  try {
    await api('/api/feedback',{id,rating:Number(data.get('rating')),recommends:data.get('recommends')==='sim'});
    form.hidden=true; message.textContent='Obrigada! Sua avaliação foi registrada.';
  } catch(err) { error.textContent=err.message; button.disabled=false; }
};
