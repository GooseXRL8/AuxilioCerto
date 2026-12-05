# AuxílioCerto

**Guia digital de orientação previdenciária para trabalhadores autônomos e informais.**

MVP acadêmico desenvolvido por João Vitor Pereira, Bernado Fontoura e Lorena.

## O que o protótipo oferece

- Visão geral com jornada guiada e atalhos para as funções principais.
- Simulador em três etapas, com perguntas sobre trabalho, contribuições e incapacidade.
- Motor de regras separado da interface para produzir orientações preliminares.
- Checklist documental com progresso salvo localmente no navegador.
- Guia de acesso ao Meu INSS, documentação e acompanhamento do requerimento.
- Guia de direitos com explicações acessíveis, lista de 18 condições divulgadas como hipóteses de dispensa de carência e fontes oficiais.
- Orientação sobre segunda análise do Atestmed e recurso administrativo, conforme informação oficial publicada em novembro de 2026.
- Interface responsiva para desktop e dispositivos móveis.

## Executar localmente

O MVP é estático e não exige instalação de dependências.

1. Baixe ou clone o repositório.
2. Abra `index.html` no navegador, ou sirva a pasta com um servidor estático local.

Exemplo com Python:

```bash
python -m http.server 8000
```

Acesse `http://localhost:8000`.

## Testes do motor de decisão

Requer Node.js instalado. Na raiz do projeto, execute:

```bash
node --test tests/engine.test.cjs
```

São 29 testes automatizados (`tests/engine.test.cjs`, com `node:test`), cobrindo:

- Os cenários principais do motor (dispensa de carência, período de graça do facultativo, doença preexistente, alertas e a lista de 18 condições).
- **Valores de fronteira:** carência com `months = 6-11` (abaixo do limite de 12, regra C4) contra `months = 12+` (C2); `months = 0` (C3) contra acidente com `months = 1-5` (C1, dispensa mesmo abaixo de 12); incapacidade com `duration = under15` (I2, até 15 dias) contra `duration = over15` (I1, mais de 15 dias); período de graça em `lastPayment = 0-6` (Q3), `7-12` obrigatório (Q4) e facultativo (Q3), e `13-24` com mais de 120 contribuições (Q5), com desemprego comprovado (Q6) e sem nenhum dos dois (Q7).
- **Trilhas de decisão:** cada orientação traz os campos `rule` (código da regra aplicada, ex. `Q3`, `C1`, `I2`) e `trace` (os valores de entrada que levaram àquela regra, ex. `lastPayment=7-12, category=facultative → Q3`), e os testes afirmam ambos.

A tabela completa das regras (Q1–Q7, C1–C4, I1–I3), com condição de disparo e orientação resultante, está em [`docs/regras-previdenciarias.md`](docs/regras-previdenciarias.md).

## Privacidade e limites

- O simulador não solicita CPF, senha Gov.br, diagnóstico detalhado ou upload de documentos.
- As respostas do simulador existem apenas durante a sessão e não são gravadas no navegador.
- O checklist salva somente os itens marcados no `localStorage` do navegador.
- O projeto não se conecta aos sistemas do INSS e não protocola requerimentos.
- O resultado é educativo. Não confirma qualidade de segurado, carência, incapacidade ou direito ao benefício. A decisão cabe ao INSS, com avaliação médico-pericial quando aplicável.

## Estrutura

```text
.
├── index.html
├── assets/
│   ├── css/styles.css
│   └── js/
│       ├── app.js
│       └── decision-engine.js
├── docs/
│   └── regras-previdenciarias.md
└── tests/
    └── engine.test.cjs
```

## Fontes oficiais de referência

As regras e os textos devem ser conferidos periodicamente. O protótipo utiliza como referências:

- [INSS — Auxílio por Incapacidade Temporária](https://www.gov.br/inss/pt-br/direitos-e-deveres/beneficios-por-incapacidade/auxilio-por-incapacidade-temporaria)
- [INSS — Qualidade de segurado](https://www.gov.br/inss/pt-br/saiba-mais/seus-direitos-e-deveres/qualidade-de-segurado)
- [Gov.br — Solicitar benefício por incapacidade temporária](https://www.gov.br/pt-br/servicos/solicitar-beneficio-por-incapacidade-temporaria-auxilio-doenca)
- [Ministério da Previdência — Lista de condições com dispensa de carência, atualizada em 2026](https://www.gov.br/previdencia/pt-br/noticias/2026/agosto/gestacao-de-alto-risco-e-incluida-na-lista-de-doencas-que-garantem-beneficios-previdenciarios-sem-a-exigencia-de-carencia-minima)
- [INSS — Segunda análise após negativa do Atestmed, notícia de 06/11/2026](https://www.gov.br/inss/pt-br/assuntos/noticias/segurados-terao-direito-a-segunda-analise-quando-o-beneficio-for-negado-por-atestmed)

## Próximas evoluções possíveis

1. Painel administrativo para manter conteúdo e regras com data de vigência e fonte.
2. Testes de usabilidade com trabalhadores autônomos e pessoas com baixa familiaridade digital.
3. Camada de acessibilidade ampliada, incluindo leitura guiada e áudio.
4. Backend somente se houver necessidade real de contas ou sincronização, com avaliação prévia de privacidade e proteção de dados.
