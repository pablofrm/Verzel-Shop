# Verzel Store — QA manual e automação Playwright

Projeto de teste técnico de QA para validar carrinho e checkout da Verzel Store, com casos de teste por heurísticas, Gherkin, evidências em vídeo e automação executável em Playwright e Cypress (JavaScript, Page Object).

## O que este repositório demonstra

- Análise de regras de negócio: cupom, frete grátis, limite de quantidade, mensagens dinâmicas e responsividade.
- Casos de teste agrupados por heurísticas em `Desafio.md`.
- Evidências e matriz de rastreabilidade em `Evidencias_de_teste.md`.
- Automação Playwright em `tests/verzel-store.spec.js`, cobrindo todos os casos criados.
- Bug conhecido documentado sem esconder falha: frete grátis no limite exato de R$ 200,00.

## Como executar

Pré-requisitos: Node.js 18+ e npm.

```bash
npm install
npx playwright install chromium
npm test
```

Outros comandos:

```bash
npm run test:headed
npm run test:report
npm run test:ui
```

A URL padrão é `https://verzel-store.qa-test-verzel-store.workers.dev`. Para apontar para outro ambiente:

```bash
BASE_URL=https://exemplo.com npm test
```

## Cobertura automatizada

| Caso | Cobertura |
| --- | --- |
| CT-STR-01 | Bloqueio da 6ª unidade pela interface |
| CT-STR-02 | Bloqueio da 6ª unidade pela API — bug conhecido, marcado com `test.fail` |
| CT-FUN-01 | Frete e desconto abaixo do limite |
| CT-FUN-02 | Frete grátis no limite exato de R$ 200,00 — bug conhecido, marcado com `test.fail` |
| CT-FUN-03 | Remoção do cupom antes de aplicar outro |
| CT-DAT-01 | Sanitização de espaços e caixa do cupom |
| CT-DAT-02 | Cupom inválido sem alterar valores |
| CT-DAT-03 | Valores monetários com duas casas decimais |
| CT-PLA-01 | Mensagens legíveis em viewport mobile 360×640 |
| CT-OPE-01 | Revogação do frete grátis ao cair abaixo do limite |
| CT-TIM-01 | Cupom expirado sem alterar valores |

## Observações honestas

- `CT-STR-02` está como `test.fail` porque a API retorna `200` ao receber quantidade 6, em vez de bloquear acima do limite de 5 unidades.
- `CT-FUN-02` está como `test.fail` porque a regra esperada não é cumprida hoje: com subtotal exato de R$ 200,00, a loja cobra R$ 19,90 de frete e exibe “Faltam R$ 0,00 para o frete grátis.” Quando o bug for corrigido, o teste passará a falhar como “inesperadamente passou”, sinalizando que a marcação deve ser removida.
- `CT-DAT-03` foi desenhado para produto de R$ 33,33, mas esse item não existe no catálogo atual. A automação valida a regra verificável de duas casas decimais com a massa disponível e registra a limitação no próprio teste.
- Os vídeos de evidência manual permanecem na raiz com os nomes dos casos para rastreabilidade direta.

## Estrutura

```text
Verzel-Shop/
├── Desafio.md
├── Evidencias_de_teste.md
├── README.md
├── package.json
├── playwright.config.js
├── tests/
│   └── verzel-store.spec.js
└── CT-*.mp4
```

## Autor

Pablo Fernando Ramos Martins — Analista de QA.

## Relatório e prints

A suíte gera relatório HTML e prints de cada cenário executado. Depois de `npm test`, abra com `npm run test:report`. Os prints ficam anexados aos testes no relatório e também nos artefatos de execução.

## Cypress (JavaScript + Page Object)

Mesmos 11 casos do Playwright, em Cypress com Page Object:

```bash
npm install
npm run test:cypress
npm run cypress:open
```

Estrutura Cypress:

```text
cypress/
├── e2e/verzel-store.cy.js
├── fixtures/products.json
└── support/
    ├── e2e.js
    └── pages/
        ├── ProductsPage.js
        ├── CartPage.js
        └── CartApi.js
```

A execução gera relatório HTML em `cypress/reports`, vídeos e print do resultado de cada cenário. Os dois bugs conhecidos (`CT-STR-02` e `CT-FUN-02`) estão documentados no próprio teste com esperado versus atual, porque o Cypress não tem equivalente direto ao `test.fail` do Playwright.
