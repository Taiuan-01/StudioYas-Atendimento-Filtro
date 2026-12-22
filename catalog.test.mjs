import test from 'node:test';
import assert from 'node:assert/strict';
import { services, defaultHours, slots, validDate, validTime } from './catalog.mjs';
test('Catálogo e horários disponíveis',()=>{
  const now={date:'2026-12-21',minute:600};
  const service=services.find(x=>x.id==='postica');
  assert.equal(services.length,11);
  assert.equal(validDate('2026-02-30'),false);
  assert.equal(validTime('25:00'),false);
  assert.ok(slots('2026-12-22',service,defaultHours,[],now).includes('09:00'));
  const times=slots('2026-12-22',service,defaultHours,[{time:'09:00',duration:60}],now);
  assert.deepEqual(times,['13:00','17:00']);
  assert.deepEqual(slots('2026-12-22',service,defaultHours,[],now),['09:00','13:00','17:00']);
  assert.deepEqual(slots('2026-12-20',service,defaultHours,[],now),[]);
  assert.deepEqual(slots('2026-12-22',service,{...defaultHours,blocked:['2026-12-22']},[],now),[]);
  assert.ok(slots('2028-12-29',service,defaultHours,[],now).includes('09:00'));
  assert.deepEqual(slots('2029-01-01',service,defaultHours,[],now),[]);
});
test('Horários definidos por data',()=>{
  const now={date:'2026-12-21',minute:0}, service=services[0];
  const hours={...defaultHours,byDate:{'2026-12-22':['10:15','14:00'],'2026-12-23':[]}};
  assert.deepEqual(slots('2026-12-22',service,hours,[],now),['10:15','14:15','18:15']);
  assert.deepEqual(slots('2026-12-22',service,hours,[{time:'10:15',duration:60}],now),['14:15','18:15']);
  assert.deepEqual(slots('2026-12-23',service,hours,[],now),[]);
});
