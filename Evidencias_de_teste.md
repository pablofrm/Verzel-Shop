# Evidências de Teste — Verzel Store

Este documento resume a execução dos cenários de carrinho e checkout da Verzel Store, com rastreabilidade entre caso de teste, critério de aceitação, resultado, evidência em vídeo e bug relacionado.

## Ambiente

- Aplicação: https://verzel-store.qa-test-verzel-store.workers.dev/
- Área validada: carrinho de compras e checkout
- Foco: cupons, frete, limite de quantidade, mensagens dinâmicas, responsividade e regras de cálculo
- Autor: Pablo Fernando Ramos Martins

## Resumo executivo

| Resultado | Quantidade |
| --- | ---: |
| PASS | 9 |
| FAIL | 1 |
| Não reproduzido | 1 |
| Total | 11 |

## Matriz de evidências

| Caso | Cenário | Critérios | Resultado | Evidência | Observação |
| --- | --- | --- | --- | --- | --- |
| CT-STR-01 | Bloqueio de quantidade máxima via interface | CA10 | PASS | `CT-STR-01.mp4` | Interface impede a 6ª unidade do mesmo produto. |
| CT-STR-02 | Bloqueio de quantidade máxima via API | CA10 | PASS automatizado | `tests/verzel-store.spec.js` | API retorna `422` com código `QUANTIDADE_MAXIMA_EXCEDIDA` ao enviar quantidade 6. |
| CT-FUN-01 | Frete e desconto abaixo do limite | CA01, CA07, CA08, CA09 | PASS | `CT-FUN-01.mp4` | Subtotal R$ 100,00, desconto R$ 10,00, frete R$ 19,90 e total R$ 109,90. |
| CT-FUN-02 | Frete grátis no valor limite exato | CA06, CA08 | FAIL | `CT-FUN-02.mp4` | Com subtotal de R$ 200,00 e cupom BEMVINDO10, o frete grátis não foi aplicado como esperado. |
| CT-FUN-03 | Substituição de cupons | CA05 | PASS | `CT-FUN-03.mp4` | Segundo cupom só é aplicado após remover o atual. |
| CT-DAT-01 | Sanitização do código do cupom | CA02 | PASS | `CT-DAT-01.mp4` | Espaços e variação de caixa são tratados. |
| CT-DAT-02 | Cupom inválido | CA03 | PASS | `CT-DAT-02.mp4` | Exibe “Cupom inválido.” sem alterar valores. |
| CT-DAT-03 | Arredondamento matemático | CA11 | Não reproduzido | Sem vídeo anexado | Cenário de R$ 33,33 com 10% não foi reproduzido na execução registrada. |
| CT-PLA-01 | Responsividade das mensagens dinâmicas | CA03, CA04, CA07 | PASS | `CT-PLA-01.mp4` | Mensagens não quebram o layout mobile. |
| CT-OPE-01 | Reversão do frete grátis | CA06, CA07 | PASS | `CT-OPE-01.mp4` | Ao cair abaixo de R$ 200,00, o frete volta a ser cobrado. |
| CT-TIM-01 | Cupom expirado | CA04 | PASS | `CT-TIM-01.mp4` | Exibe “Cupom expirado.” e não altera valores. |

## Bugs e pontos de atenção

### BUG-01 — Frete grátis não aplicado no limite exato

- Caso relacionado: CT-FUN-02
- Severidade sugerida: alta, porque afeta valor final da compra
- Passos: adicionar produtos totalizando exatamente R$ 200,00 e aplicar o cupom `BEMVINDO10`.
- Resultado esperado: frete grátis, pois a regra é avaliada antes do desconto; total de R$ 180,00.
- Resultado obtido: desconto do frete não aplicado.
- Evidência: `CT-FUN-02.mp4`

### CT-STR-02 — API bloqueia quantidade acima do limite

- Caso relacionado: CT-STR-02
- Passos automatizados: enviar `POST /api/carrinho/calcular` com quantidade `6` para um produto.
- Resultado esperado: erro de validação informando limite máximo de 5 unidades.
- Resultado automatizado: `422` com código `QUANTIDADE_MAXIMA_EXCEDIDA`.
- Evidência: teste `CT-STR-02` em `tests/verzel-store.spec.js`.

## Lacunas de evidência

- CT-DAT-03 precisa de massa/produto que permita reproduzir o arredondamento de R$ 33,33 com desconto de 10%.
- Os vídeos estão na raiz do repositório; uma organização futura pode movê-los para `evidencias/videos/` e atualizar os links.

## Conclusão

A suíte cobre regras críticas de carrinho e checkout, especialmente cupom, frete, limite de quantidade e mensagens ao usuário. O principal risco encontrado é o frete grátis no limite exato de R$ 200,00. A automação Playwright cobre todos os casos criados e mantém esse bug visível com `test.fail`.
