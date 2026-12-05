# Regras previdenciárias usadas no MVP

> Documento de apoio à lógica educativa do protótipo. Não é parecer jurídico e não substitui a legislação, os atos normativos, a consulta ao CNIS ou a análise do INSS.

## Requisitos gerais exibidos

1. Qualidade de segurado na data de início da incapacidade.
2. Incapacidade temporária para o trabalho ou atividade habitual por mais de 15 dias consecutivos.
3. Carência de 12 contribuições mensais, em regra, ressalvadas as hipóteses legais de dispensa.
4. Doença ou lesão preexistente à filiação não gera benefício automaticamente. A incapacidade decorrente de progressão ou agravamento pode ser analisada como exceção.

## Tabela de regras do motor de decisão

Cada orientação do simulador é produzida por uma regra do motor (`assets/js/decision-engine.js`). A tabela abaixo é a referência completa das regras aplicadas. Os códigos seguem a ordem de avaliação do motor: dentro de cada bloco, a primeira regra cuja condição é atendida é a aplicada.

### Qualidade de segurado (Q1–Q7)

| Código | Condição de disparo | Orientação resultante |
| --- | --- | --- |
| Q1 | `contributionStatus = no` ou `months = 0` | Atenção — "Não há contribuição informada" |
| Q2 | `lastPayment = current` | Possível — "Pode haver qualidade de segurado" |
| Q3 | `lastPayment = 0-6`, ou `category = facultative` com `lastPayment = 7-12` | Possível — "Pode estar dentro do período de graça" |
| Q4 | `lastPayment = 7-12` (demais categorias) | Revisar — "Verifique o período de graça" |
| Q5 | `lastPayment = 13-24` e `longRecord = yes` (mais de 120 contribuições) | Possível — "Pode existir prorrogação do período de graça" |
| Q6 | `lastPayment = 13-24` e `unemploymentProof = yes` | Revisar — "Procure análise do período de graça" |
| Q7 | Demais casos (última contribuição há mais tempo ou desconhecida) | Atenção — "A qualidade de segurado exige análise individual" |

### Carência (C1–C4)

| Código | Condição de disparo | Orientação resultante |
| --- | --- | --- |
| C1 | `cause = accident` ou `cause = work`, ou `exemptCondition = yes` | Possível — "Pode existir dispensa de carência" |
| C2 | `months = 12+` | Possível — "A carência pode estar cumprida" |
| C3 | `months = 0` ou `contributionStatus = no` | Atenção — "A carência pode não estar cumprida" |
| C4 | Demais casos | Revisar — "A carência precisa ser confirmada" |

Observação: a ordem importa. Com `months = 12+`, a regra C2 dispara antes da C3, mesmo quando `contributionStatus = no`; a C3 só é alcançada quando a C1 e a C2 não disparam.

### Incapacidade temporária (I1–I3)

| Código | Condição de disparo | Orientação resultante |
| --- | --- | --- |
| I1 | `duration = over15` (mais de 15 dias) | Possível — "O período informado supera 15 dias" |
| I2 | `duration = under15` (até 15 dias) | Atenção — "O período informado é de até 15 dias" |
| I3 | Demais casos (duração desconhecida) | Revisar — "A duração da incapacidade precisa ser esclarecida" |

## Trilha de decisão

Cada um dos três blocos da orientação (`quality`, `carencia`, `incapacity`) devolvidos por `evaluate()` traz, além de `key`, `label`, `level`, `title` e `detail`, dois campos de rastreabilidade:

- **`rule`**: o código da regra aplicada (por exemplo, `"Q3"`, `"C1"`, `"I2"`), conforme a tabela acima.
- **`trace`**: um texto curto em português indicando os valores de entrada que levaram àquela regra, no formato `campo=valor, campo=valor → CÓDIGO`. Exemplo: `lastPayment=7-12, category=facultative → Q3`.

Com a trilha, qualquer orientação pode ser conferida: basta ler o `rule` e o `trace` e verificar na tabela qual condição disparou. Os testes em `tests/engine.test.cjs` afirmam o código da regra e o conteúdo da trilha para os valores de fronteira (por exemplo, `months = 6-11` contra `months = 12+`, e `duration = under15` contra `duration = over15`).

## Período de graça: orientação sem cálculo conclusivo

O motor apresenta alertas para consulta individual. O período de manutenção da qualidade varia conforme categoria, datas e condições do segurado. Como referência geral:

- Segurados obrigatórios que deixam atividade remunerada podem manter a qualidade por até 12 meses, com hipóteses legais de extensão.
- Mais de 120 contribuições mensais sem perda da qualidade pode permitir extensão do período.
- O desemprego involuntário comprovado pode ser relevante para outra prorrogação.
- Para o segurado facultativo, a regra geral é de até 6 meses após cessarem as contribuições.

O protótipo não calcula datas-limite. A confirmação deve ser feita pelo CNIS e pelo INSS.

## Hipóteses de dispensa de carência

A dispensa pode ocorrer em caso de acidente de qualquer natureza ou causa, doença profissional ou do trabalho e nas condições previstas em lista interministerial. A lista divulgada em 2026 contém 18 condições:

1. Tuberculose ativa.
2. Hanseníase.
3. Transtorno mental grave com alienação mental.
4. Neoplasia maligna.
5. Cegueira.
6. Paralisia irreversível e incapacitante.
7. Cardiopatia grave.
8. Doença de Parkinson.
9. Espondilite anquilosante.
10. Nefropatia grave.
11. Doença de Paget em estado avançado.
12. Aids.
13. Contaminação por radiação, conforme conclusão da medicina especializada.
14. Hepatopatia grave.
15. Esclerose múltipla.
16. Acidente vascular encefálico agudo.
17. Abdome agudo cirúrgico.
18. Gestação de alto risco.

A lista não representa concessão automática. A qualidade de segurado continua necessária e a Perícia Médica Federal avalia o enquadramento e a incapacidade.

## Atestmed e revisão do pedido

O usuário deve conferir a comunicação oficial do próprio processo para identificar a modalidade de análise, os prazos e os canais disponíveis. O protótipo oferece link para o comunicado do INSS sobre segunda análise após negativa do Atestmed, mas não calcula prazos nem realiza recursos.

## Referências oficiais

- https://www.gov.br/inss/pt-br/direitos-e-deveres/beneficios-por-incapacidade/auxilio-por-incapacidade-temporaria
- https://www.gov.br/inss/pt-br/saiba-mais/seus-direitos-e-deveres/qualidade-de-segurado
- https://www.gov.br/pt-br/servicos/solicitar-beneficio-por-incapacidade-temporaria-auxilio-doenca
- https://www.gov.br/previdencia/pt-br/noticias/2026/agosto/gestacao-de-alto-risco-e-incluida-na-lista-de-doencas-que-garantem-beneficios-previdenciarios-sem-a-exigencia-de-carencia-minima
- https://www.gov.br/inss/pt-br/assuntos/noticias/segurados-terao-direito-a-segunda-analise-quando-o-beneficio-for-negado-por-atestmed
