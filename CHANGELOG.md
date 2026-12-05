# Histórico de versões

## 0.3.0 — Trilha de decisão e cobertura de fronteira

- Trilha de decisão no motor (`assets/js/decision-engine.js`): cada um dos três blocos da orientação (qualidade de segurado, carência e incapacidade) agora traz os campos `rule` (código da regra aplicada, ex. `Q3`, `C1`, `I2`) e `trace` (valores de entrada que levaram à regra, ex. `lastPayment=7-12, category=facultative → Q3`). Nenhuma decisão do motor foi alterada.
- Testes de valores de fronteira e de trilha (`tests/engine.test.cjs`): 18 novos testes, totalizando 29 — carência em 6–11 contra 12+ contribuições, dispensa com 1–5 contribuições, incapacidade até 15 contra mais de 15 dias, e todas as faixas do período de graça (0–6, 7–12 obrigatório e facultativo, 13–24 com mais de 120 contribuições, com desemprego comprovado e sem nenhum dos dois).
- Tabela de regras na documentação (`docs/regras-previdenciarias.md`): códigos Q1–Q7, C1–C4 e I1–I3, com condição de disparo e orientação resultante, e seção explicando o campo de trilha de decisão.

## 0.2.0 — Evolução do MVP

- Interface reorganizada em cinco áreas de navegação.
- Simulador dividido em três etapas com validação das respostas.
- Motor de regras previdenciárias separado da interface.
- Orientações sobre carência, qualidade de segurado, período de graça e incapacidade temporária.
- Tratamento de situações de contribuinte facultativo, MEI, trabalhador informal, segurado especial e desempregado.
- Inclusão das 18 condições divulgadas em 2026 como hipóteses de dispensa de carência.
- Guia de acesso ao Meu INSS, checklist documental e fontes oficiais.
- Progresso do checklist salvo localmente no navegador.
- Avisos de privacidade e limites do simulador.
- Testes automatizados para os cenários principais do motor de decisão.

## Próximas versões

- Melhorias de acessibilidade e leitura guiada.
- Testes de usabilidade com o público-alvo.
- Revisão periódica das regras com versionamento por data de vigência.
