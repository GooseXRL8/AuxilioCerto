(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const STORAGE = 'auxiliocerto.checklist.v2';
  const titles = {inicio:'Visão geral',simulador:'Simulador',documentos:'Meus documentos',requerimento:'Como solicitar',direitos:'Guia de direitos'};
  let view = 'inicio';
  let step = 0;
  const form = $('#simForm');
  const result = $('#result');

  function navigate(name) {
    if (!titles[name]) return;
    view = name;
    $$('.view').forEach(el => el.classList.toggle('active', el.id === name));
    $$('.nav').forEach(el => el.classList.toggle('active', el.dataset.view === name));
    $('#crumb').textContent = titles[name];
    $('#sidebar').classList.remove('open');
    window.scrollTo({top:0,behavior:'smooth'});
  }
  $$('[data-view]').forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.view)));
  $$('[data-go]').forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.go)));
  $('#menu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));

  const steps = $$('.step', form);
  const stepLabels = ['SUA ATIVIDADE','CONTRIBUIÇÕES','INCAPACIDADE'];
  const stepTitles = ['Sua atividade','Contribuições','Incapacidade'];
  function showStep() {
    steps.forEach((el,i) => el.classList.toggle('active',i===step));
    $('#stepName').textContent = 'ETAPA ' + (step+1) + ' DE 3 · ' + stepLabels[step];
    $('#stepNumber').textContent = (step+1) + '/3';
    $('#simProgress').style.width = ((step+1)/3*100) + '%';
    $('#back').disabled = step===0;
    $('#next').textContent = step===2 ? 'Ver minha orientação →' : 'Continuar →';
    $$('.sim-aside li').forEach((el,i)=>el.classList.toggle('current',i===step));
  }
  function currentStepValid() {
    const fields = $$('select[required]',steps[step]);
    for (const field of fields) {
      if (!field.value) {
        field.focus();
        field.setCustomValidity('Selecione uma opção para continuar.');
        field.reportValidity();
        field.addEventListener('change',()=>field.setCustomValidity(''),{once:true});
        return false;
      }
    }
    return true;
  }
  $('#back').addEventListener('click',()=>{if(step>0){step--;showStep();}});
  $('#next').addEventListener('click',()=>{
    if(!currentStepValid()) return;
    if(step<2){step++;showStep();return;}
    const answerIds = ['category','contributionStatus','months','lastPayment','longRecord','unemploymentProof','duration','cause','exemptCondition','preexisting'];
    const answers = Object.fromEntries(answerIds.map(id => [id, $('#' + id).value]));
    const guidance = window.AuxilioCertoEngine.evaluate(answers);
    renderResult(guidance);
  });
  function renderResult(data) {
    form.classList.add('hidden');
    result.classList.remove('hidden');
    const heading = document.createElement('h2');
    heading.textContent = data.overall;
    result.replaceChildren(heading);
    const intro = document.createElement('p');
    intro.textContent = 'Veja os pontos que merecem atenção. Esta simulação não confirma direito ao benefício nem substitui a análise do INSS.';
    result.append(intro);
    data.checks.forEach(item=>{
      const article=document.createElement('article');
      article.className='result-item';
      const tag=document.createElement('span');tag.className='pill';tag.textContent=item.label.toUpperCase();
      const h=document.createElement('h3');h.textContent=item.title;
      const p=document.createElement('p');p.textContent=item.detail;
      article.append(tag,h,p);result.append(article);
    });
    if(data.alerts.length){
      const h=document.createElement('h3');h.textContent='Pontos importantes para conferir';result.append(h);
      const ul=document.createElement('ul');
      data.alerts.forEach(message=>{const li=document.createElement('li');li.textContent=message;ul.append(li);});
      result.append(ul);
    }
    const h=document.createElement('h3');h.textContent='Próximos passos';result.append(h);
    const ol=document.createElement('ol');
    data.nextSteps.forEach(message=>{const li=document.createElement('li');li.textContent=message;ol.append(li);});
    result.append(ol);
    const note=document.createElement('p');note.className='disclaimer';note.textContent='A decisão depende da análise administrativa e médico-pericial do INSS. Procure orientação individual diante de dúvidas ou situações específicas.';result.append(note);
    const restart=document.createElement('button');restart.className='primary';restart.textContent='Refazer simulação';restart.addEventListener('click',resetSimulation);result.append(restart);
    $('#stepName').textContent='ORIENTAÇÃO CONCLUÍDA';$('#stepNumber').textContent='✓';$('#simProgress').style.width='100%';
    $$('.sim-aside li').forEach(el=>el.classList.remove('current'));
    $('#simProgress').scrollIntoView({behavior:'smooth',block:'center'});
  }
  function resetSimulation(){
    form.reset();form.classList.remove('hidden');result.classList.add('hidden');result.replaceChildren();step=0;showStep();
  }
  showStep();

  const docChecks=$$('.check-list [data-doc]');
  function loadChecked(){
    let saved={};
    try{saved=JSON.parse(localStorage.getItem(STORAGE)||'{}')||{};}catch(_){saved={};}
    docChecks.forEach(input=>{input.checked=Boolean(saved[input.dataset.doc]);});
    updateProgress();
  }
  function updateProgress(){
    const done=docChecks.filter(x=>x.checked).length, total=docChecks.length, pct=Math.round(done/total*100);
    $('#checkCount').textContent=done+'/'+total;
    $('#progressLabel').textContent=done+' de '+total+' documentos';
    $('#docProgress').style.width=pct+'%';$('#homeProgress').style.width=pct+'%';
    $('#progressText').textContent=done===total?'Você marcou todos os itens desta lista. Confira as exigências no Meu INSS.':done+' item(ns) marcado(s). A lista é apenas orientativa.';
    try{localStorage.setItem(STORAGE,JSON.stringify(Object.fromEntries(docChecks.map(x=>[x.dataset.doc,x.checked]))));}catch(_){}
  }
  docChecks.forEach(input=>input.addEventListener('change',updateProgress));
  $('#clearChecklist').addEventListener('click',()=>{docChecks.forEach(x=>x.checked=false);updateProgress();});
  loadChecked();

  const diseaseList=$('#diseaseList');
  window.AuxilioCertoEngine.DISEASES.forEach(name=>{const li=document.createElement('li');li.textContent=name;diseaseList.append(li);});
})();
