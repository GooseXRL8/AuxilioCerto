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

// --- Valores de fronteira e trilhas de decisão (exigência da entrega) ---

test('carência: 6 a 11 contribuições ficam abaixo do limite de 12 (C4)',()=>{
  const r=engine.evaluate(base({months:'6-11'}));
  assert.equal(r.checks[1].rule,'C4');
  assert.equal(r.checks[1].level,'review');
  assert.match(r.checks[1].trace,/months=6-11/);
});

test('carência: 12 ou mais contribuições atingem o limite (C2)',()=>{
  const r=engine.evaluate(base({months:'12+'}));
  assert.equal(r.checks[1].rule,'C2');
  assert.equal(r.checks[1].level,'possible');
  assert.match(r.checks[1].trace,/months=12\+/);
});

test('carência: nenhuma contribuição não cumpre a carência (C3)',()=>{
  const r=engine.evaluate(base({months:'0'}));
  assert.equal(r.checks[1].rule,'C3');
  assert.equal(r.checks[1].level,'attention');
  assert.match(r.checks[1].trace,/months=0/);
});

test('carência: acidente dispensa a carência mesmo com 1 a 5 contribuições (C1)',()=>{
  const r=engine.evaluate(base({months:'1-5',cause:'accident'}));
  assert.equal(r.checks[1].rule,'C1');
  assert.equal(r.checks[1].level,'possible');
  assert.match(r.checks[1].trace,/cause=accident/);
});

test('carência: condição da lista oficial dispensa a carência mesmo com 1 a 5 contribuições (C1)',()=>{
  const r=engine.evaluate(base({months:'1-5',exemptCondition:'yes'}));
  assert.equal(r.checks[1].rule,'C1');
  assert.equal(r.checks[1].level,'possible');
  assert.match(r.checks[1].trace,/exemptCondition=yes/);
});

test('carência: 1 a 5 contribuições, sem dispensa, precisa ser confirmada (C4)',()=>{
  const r=engine.evaluate(base({months:'1-5'}));
  assert.equal(r.checks[1].rule,'C4');
  assert.equal(r.checks[1].level,'review');
});

test('incapacidade: mais de 15 dias supera o limite temporal (I1)',()=>{
  const r=engine.evaluate(base({duration:'over15'}));
  assert.equal(r.checks[2].rule,'I1');
  assert.equal(r.checks[2].level,'possible');
  assert.match(r.checks[2].trace,/duration=over15/);
});

test('incapacidade: até 15 dias fica no limite inferior (I2)',()=>{
  const r=engine.evaluate(base({duration:'under15'}));
  assert.equal(r.checks[2].rule,'I2');
  assert.equal(r.checks[2].level,'attention');
  assert.match(r.checks[2].trace,/duration=under15/);
});

test('incapacidade: duração desconhecida precisa ser esclarecida (I3)',()=>{
  const r=engine.evaluate(base({duration:'unknown'}));
  assert.equal(r.checks[2].rule,'I3');
  assert.equal(r.checks[2].level,'review');
  assert.match(r.checks[2].trace,/duration=unknown/);
});

test('período de graça: última contribuição há até 6 meses (Q3)',()=>{
  const r=engine.evaluate(base({lastPayment:'0-6'}));
  assert.equal(r.checks[0].rule,'Q3');
  assert.equal(r.checks[0].level,'possible');
  assert.match(r.checks[0].trace,/lastPayment=0-6/);
});

test('período de graça: 7 a 12 meses para segurado obrigatório exige verificação (Q4)',()=>{
  const r=engine.evaluate(base({category:'individual',lastPayment:'7-12'}));
  assert.equal(r.checks[0].rule,'Q4');
  assert.equal(r.checks[0].level,'review');
  assert.match(r.checks[0].trace,/lastPayment=7-12/);
});

test('período de graça: 7 a 12 meses para segurado facultativo fica dentro do período (Q3)',()=>{
  const r=engine.evaluate(base({category:'facultative',lastPayment:'7-12'}));
  assert.equal(r.checks[0].rule,'Q3');
  assert.equal(r.checks[0].level,'possible');
  assert.match(r.checks[0].trace,/category=facultative/);
});

test('período de graça: 13 a 24 meses com mais de 120 contribuições pode prorrogar (Q5)',()=>{
  const r=engine.evaluate(base({lastPayment:'13-24',longRecord:'yes'}));
  assert.equal(r.checks[0].rule,'Q5');
  assert.equal(r.checks[0].level,'possible');
  assert.match(r.checks[0].trace,/longRecord=yes/);
});

test('período de graça: 13 a 24 meses sem histórico longo nem desemprego exige análise individual (Q7)',()=>{
  const r=engine.evaluate(base({lastPayment:'13-24',longRecord:'no',unemploymentProof:'no'}));
  assert.equal(r.checks[0].rule,'Q7');
  assert.equal(r.checks[0].level,'attention');
  assert.match(r.checks[0].trace,/lastPayment=13-24/);
});

test('período de graça: 13 a 24 meses com desemprego comprovado direciona para análise (Q6)',()=>{
  const r=engine.evaluate(base({lastPayment:'13-24',unemploymentProof:'yes'}));
  assert.equal(r.checks[0].rule,'Q6');
  assert.equal(r.checks[0].level,'review');
  assert.match(r.checks[0].trace,/unemploymentProof=yes/);
});

test('período de graça: contribuição atual indica possível qualidade de segurado (Q2)',()=>{
  const r=engine.evaluate(base({lastPayment:'current'}));
  assert.equal(r.checks[0].rule,'Q2');
  assert.equal(r.checks[0].level,'possible');
  assert.match(r.checks[0].trace,/lastPayment=current/);
});

test('sem contribuição: qualidade (Q1) e carência (C3) apontam ausência de contribuição',()=>{
  // months precisa estar abaixo de 12: com months='12+' a regra C2 dispara antes da C3.
  const r=engine.evaluate(base({contributionStatus:'no',months:'1-5'}));
  assert.equal(r.checks[0].rule,'Q1');
  assert.equal(r.checks[0].level,'attention');
  assert.match(r.checks[0].trace,/contributionStatus=no/);
  assert.equal(r.checks[1].rule,'C3');
  assert.equal(r.checks[1].level,'attention');
});

test('trilha de decisão: cada check traz o código da regra e os valores de entrada',()=>{
  const r=engine.evaluate(base({category:'facultative',lastPayment:'7-12',months:'6-11',duration:'under15'}));
  assert.deepEqual(r.checks.map(x=>x.rule),['Q3','C4','I2']);
  assert.match(r.checks[0].trace,/lastPayment=7-12, category=facultative → Q3/);
  assert.match(r.checks[1].trace,/months=6-11/);
  assert.match(r.checks[2].trace,/duration=under15 → I2/);
});
