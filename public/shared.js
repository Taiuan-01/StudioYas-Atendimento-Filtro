const paths = {
  arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  heart:'<path d="M20.8 8.5c0 4.5-8.8 10.5-8.8 10.5S3.2 13 3.2 8.5a4.6 4.6 0 0 1 8.8-1.9 4.6 4.6 0 0 1 8.8 1.9Z"/>',
  almond:'<path d="M8 18c-1-3-1-8 4-14 5 6 5 11 4 14-1 3-7 3-8 0Z"/><path d="M9 15c2 1 4 1 6 0M10 9l1-2"/>',
  drop:'<path d="M12 3c2 4 7 8 7 13a7 7 0 0 1-14 0c0-5 5-9 7-13Z"/><path d="M8 15c0 2 1 4 3 4"/>',
  sparkle:'<path d="m12 3 2.1 6.9L21 12l-6.9 2.1L12 21l-2.1-6.9L3 12l6.9-2.1L12 3Z"/><path d="m20 2 .6 2.4L23 5l-2.4.6L20 8l-.6-2.4L17 5l2.4-.6Z"/>',
  flower:'<path d="M12 8c-4-7-9-2-5 2-7 1-5 7 1 6 0 6 7 6 8 0 6 1 8-5 1-6 4-4-1-9-5-2Z"/><circle cx="12" cy="12" r="2.5"/>',
  brush:'<path d="m14 3 6 6-8 8-6-6 8-8Zm-8 8c-3 2-2 7-4 10 5 0 8-1 10-4m0-12 6 6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  check:'<path d="m4 12 5 5L20 6"/>'
};
export function icon(name, cls='') {
  return '<svg class="icon '+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||'')+'</svg>';
}
export function hydrateIcons() {
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
}
export const money = n => n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export const escapeHTML = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function api(path, data) {
  const res = await fetch(path, data === undefined ? {} : {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || 'Não foi possível continuar.');
  return result;
}
export function dateLabel(d) {
  return new Date(d+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'});
}
export function todayISO() {
  return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
}
