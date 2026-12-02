const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../assets/js/decision-engine.js');

function base(overrides = {}) {
  return {
    category:'individual', contributionStatus:'yes', months:'12+',
    lastPayment:'current', longRecord:'no', unemploymentProof:'no',
    duration:'over15', cause:'common', exemptCondition:'no', preexisting:'no',
    ...overrides
  };
}

test('motor retorna os três blocos principais de orientação',()=>{
  const r=engine.evaluate(base());
  assert.deepEqual(r.checks.map(x=>x.key),['quality','carencia','incapacity']);
});

test('acidente pode indicar dispensa de carência',()=>{
  const r=engine.evaluate(base({cause:'accident',months:'1-5'}));
  assert.match(r.checks[1].title,/dispensa de carência/i);
});

test('condição da lista oficial pode indicar dispensa de carência',()=>{
  const r=engine.evaluate(base({exemptCondition:'yes',months:'1-5'}));
  assert.match(r.checks[1].title,/dispensa de carência/i);
});

test('12 contribuições são tratadas como possível cumprimento, não garantia',()=>{
  const r=engine.evaluate(base());
  assert.match(r.checks[1].title,/pode estar cumprida/i);
  assert.match(r.checks[1].detail,/confira/i);
});

test('segurado facultativo recebe orientação própria de período de graça',()=>{
  const r=engine.evaluate(base({category:'facultative',lastPayment:'0-6'}));
  assert.match(r.checks[0].detail,/6 meses/i);
});

test('doença preexistente agravada gera alerta',()=>{
  const r=engine.evaluate(base({preexisting:'worsened'}));
  assert.ok(r.alerts.some(x=>/agravamento/i.test(x)));
});

test('afastamento de até 15 dias não é tratado como requisito temporal cumprido',()=>{
  const r=engine.evaluate(base({duration:'under15'}));
  assert.equal(r.checks[2].level,'attention');
});

test('lista informativa contém 18 condições divulgadas em 2026',()=>{
  assert.equal(engine.DISEASES.length,18);
  assert.ok(engine.DISEASES.includes('Gestação de alto risco'));
});

test('mais de 120 contribuições pode indicar prorrogação',()=>{
  const r=engine.evaluate(base({lastPayment:'13-24',longRecord:'yes'}));
  assert.equal(r.checks[0].level,'possible');
  assert.match(r.checks[0].detail,/120 contribuições/i);
});

test('desemprego comprovado direciona para análise individual',()=>{
  const r=engine.evaluate(base({lastPayment:'13-24',unemploymentProof:'yes'}));
  assert.equal(r.checks[0].level,'review');
  assert.match(r.checks[0].detail,/desemprego involuntário comprovado/i);
});

test('trabalho informal sem contribuição gera alerta específico',()=>{
  const r=engine.evaluate(base({category:'informal',contributionStatus:'no',months:'0'}));
  assert.ok(r.alerts.some(x=>/trabalhava sem registro/i.test(x)));
});
