(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AuxilioCertoEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const DISEASES = [
    'Tuberculose ativa','Hanseníase','Transtorno mental grave com alienação mental',
    'Neoplasia maligna','Cegueira','Paralisia irreversível e incapacitante',
    'Cardiopatia grave','Doença de Parkinson','Espondilite anquilosante','Nefropatia grave',
    'Doença de Paget em estado avançado','Aids','Contaminação por radiação',
    'Hepatopatia grave','Esclerose múltipla','Acidente vascular encefálico agudo',
    'Abdome agudo cirúrgico','Gestação de alto risco'
  ];
  function evaluate(a) {
    const alerts = [];
    let quality = { level:'review', title:'Qualidade de segurado: precisa conferir', detail:'A qualidade de segurado depende da categoria e das datas de contribuição. Consulte o CNIS e as regras do período de graça.' };
    if (a.contributionStatus === 'no' || a.months === '0') {
      quality = { level:'attention', title:'Não há contribuição informada', detail:'Sem filiação ou qualidade de segurado, em regra não há cobertura pelo benefício previdenciário. Verifique se houve atividade ou vínculo que ainda não aparece no CNIS.', rule:'Q1', trace:`contributionStatus=${a.contributionStatus}, months=${a.months} → Q1` };
    } else if (a.lastPayment === 'current') {
      quality = { level:'possible', title:'Pode haver qualidade de segurado', detail:'Você informou contribuição ou vínculo atual. Confirme no CNIS se os recolhimentos e vínculos estão registrados corretamente.', rule:'Q2', trace:`lastPayment=${a.lastPayment} → Q2` };
    } else if (a.lastPayment === '0-6' || (a.category === 'facultative' && a.lastPayment === '7-12')) {
      quality = { level:'possible', title:'Pode estar dentro do período de graça', detail:'O período de manutenção da qualidade varia conforme a categoria. Para segurado facultativo, a regra geral é de até 6 meses após cessarem as contribuições.', rule:'Q3', trace:`lastPayment=${a.lastPayment}, category=${a.category} → Q3` };
    } else if (a.lastPayment === '7-12') {
      quality = { level:'review', title:'Verifique o período de graça', detail:'Em muitas situações de segurado obrigatório, o período de graça geral é de até 12 meses. Confirme as datas e condições específicas.', rule:'Q4', trace:`lastPayment=${a.lastPayment}, category=${a.category} → Q4` };
    } else if (a.lastPayment === '13-24' && a.longRecord === 'yes') {
      quality = { level:'possible', title:'Pode existir prorrogação do período de graça', detail:'Mais de 120 contribuições sem perda da qualidade pode permitir extensão do período de graça. Confira o histórico completo e as datas no CNIS.', rule:'Q5', trace:`lastPayment=${a.lastPayment}, longRecord=${a.longRecord} → Q5` };
    } else if (a.lastPayment === '13-24' && a.unemploymentProof === 'yes') {
      quality = { level:'review', title:'Procure análise do período de graça', detail:'O desemprego involuntário comprovado pode ser relevante para uma prorrogação. A comprovação e a contagem devem ser avaliadas no caso concreto.', rule:'Q6', trace:`lastPayment=${a.lastPayment}, unemploymentProof=${a.unemploymentProof} → Q6` };
    } else {
      quality = { level:'attention', title:'A qualidade de segurado exige análise individual', detail:'Como a última contribuição foi há mais tempo ou é desconhecida, consulte o CNIS e procure orientação no INSS ou na Defensoria Pública.', rule:'Q7', trace:`lastPayment=${a.lastPayment}, longRecord=${a.longRecord}, unemploymentProof=${a.unemploymentProof} → Q7` };
    }
    if (a.category === 'informal' && (a.contributionStatus === 'no' || a.months === '0')) {
      alerts.push('Se você trabalhava sem registro, guarde comprovantes da atividade e procure orientação sobre eventual vínculo ou enquadramento previdenciário. O simulador não reconhece vínculo empregatício.');
    }
    let carencia;
    if (a.cause === 'accident' || a.cause === 'work' || a.exemptCondition === 'yes') {
      carencia = { level:'possible', title:'Pode existir dispensa de carência', detail:'Acidentes de qualquer natureza, doenças profissionais ou do trabalho e condições previstas em lista oficial podem dispensar a carência. A qualidade de segurado e a incapacidade continuam sendo avaliadas.', rule:'C1', trace:`cause=${a.cause}, exemptCondition=${a.exemptCondition} → C1` };
    } else if (a.months === '12+') {
      carencia = { level:'possible', title:'A carência pode estar cumprida', detail:'Você informou 12 ou mais contribuições. Confira se são válidas, se atendem às regras aplicáveis e se há qualidade de segurado.', rule:'C2', trace:`months=${a.months} → C2` };
    } else if (a.months === '0' || a.contributionStatus === 'no') {
      carencia = { level:'attention', title:'A carência pode não estar cumprida', detail:'A regra geral exige 12 contribuições mensais, ressalvadas as hipóteses legais de dispensa. Procure orientação sobre sua situação previdenciária.', rule:'C3', trace:`months=${a.months}, contributionStatus=${a.contributionStatus} → C3` };
    } else {
      carencia = { level:'review', title:'A carência precisa ser confirmada', detail:'A regra geral é de 12 contribuições mensais, mas existem hipóteses de dispensa e situações específicas. Confira seu CNIS e a legislação aplicável.', rule:'C4', trace:`months=${a.months}, cause=${a.cause}, exemptCondition=${a.exemptCondition} → C4` };
    }
    let incapacity;
    if (a.duration === 'over15') {
      incapacity = { level:'possible', title:'O período informado supera 15 dias', detail:'Esse dado pode atender ao critério temporal geral. Ainda é necessário comprovar que a incapacidade impede o exercício da atividade habitual.', rule:'I1', trace:`duration=${a.duration} → I1` };
    } else if (a.duration === 'under15') {
      incapacity = { level:'attention', title:'O período informado é de até 15 dias', detail:'O benefício por incapacidade temporária exige, em regra, incapacidade por mais de 15 dias consecutivos. Reavalie a situação se o afastamento se prolongar.', rule:'I2', trace:`duration=${a.duration} → I2` };
    } else {
      incapacity = { level:'review', title:'A duração da incapacidade precisa ser esclarecida', detail:'Converse com o profissional de saúde sobre o período estimado de afastamento e mantenha os documentos médicos atualizados.', rule:'I3', trace:`duration=${a.duration} → I3` };
    }
    if (a.preexisting === 'yes') alerts.push('Se a doença já existia antes da filiação, o benefício não é automático. Pode haver direito quando a incapacidade decorre de progressão ou agravamento posterior.');
    if (a.preexisting === 'worsened') alerts.push('A progressão ou o agravamento de uma doença anterior pode ser relevante. Relatórios médicos que expliquem a evolução e as limitações funcionais podem ajudar na análise.');
    if (a.preexisting === 'unsure') alerts.push('A data de início da doença e da incapacidade pode ser importante. Procure orientação individual se não souber informar.');
    if (a.contributionStatus === 'unsure' || a.months === 'unsure' || a.lastPayment === 'unknown' || a.longRecord === 'unsure' || a.unemploymentProof === 'unsure' || a.exemptCondition === 'unsure' || a.cause === 'unsure') alerts.push('Há respostas que precisam ser confirmadas. Consulte o CNIS e leia as orientações diretamente nos canais oficiais.');
    if (a.category === 'special') alerts.push('O segurado especial possui regras próprias de comprovação da atividade rural. A análise não se limita a contar contribuições mensais.');
    return {
      overall:'Orientação preliminar — não é uma decisão do INSS',
      checks:[
        {key:'quality',label:'Qualidade de segurado',...quality},
        {key:'carencia',label:'Carência',...carencia},
        {key:'incapacity',label:'Incapacidade temporária',...incapacity}
      ],
      alerts,
      nextSteps:[
        'Consulte seu CNIS e confira vínculos, remunerações e contribuições.',
        'Reúna atestado, laudo ou relatório médico e exames complementares.',
        'Acesse o Meu INSS ou ligue para a Central 135 para seguir as instruções oficiais.',
        'Se houver negativa, confira imediatamente a comunicação e os prazos nela informados.'
      ]
    };
  }
  return { evaluate, DISEASES };
});
