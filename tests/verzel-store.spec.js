const { test, expect } = require('@playwright/test');

const PRODUCTS = {
  backpack: { id: 'P005', name: 'Mochila Urbana 20L', price: 100 },
  bottle: { id: 'P008', name: 'Garrafa Térmica 750ml', price: 50 },
  shirt: { id: 'P001', name: 'Camiseta Essencial', price: 59.9 },
};

async function addProduct(page, product, times = 1) {
  const card = page.getByRole('article', { name: product.name });
  await expect(card).toBeVisible();
  for (let i = 0; i < times; i += 1) {
    await card.getByRole('button', { name: 'Adicionar ao carrinho' }).click();
  }
}

async function openCart(page) {
  await page.locator('a[href="/carrinho"]').click();
  await expect(page.getByRole('heading', { name: 'Carrinho' })).toBeVisible();
}

async function expectSummary(page, term, value) {
  const keys = {
    Subtotal: 'subtotal',
    Desconto: 'desconto',
    Frete: 'frete',
    Total: 'total',
  };
  const summary = page.getByRole('region', { name: 'Resumo do pedido' });
  await expect(summary.locator(`dd[data-valor="${keys[term]}"]`)).toContainText(
    value,
  );
}

async function applyCoupon(page, coupon) {
  await page.getByLabel('Cupom de desconto').fill(coupon);
  await page.getByRole('button', { name: 'Aplicar cupom' }).click();
}

async function calculate(request, payload) {
  const response = await request.post('/api/carrinho/calcular', { data: payload });
  return { response, body: await response.json() };
}

test.describe('Verzel Store — carrinho e checkout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('article', { name: PRODUCTS.backpack.name }),
    ).toBeVisible();
  });

  test('CT-STR-01 bloqueia a 6ª unidade pela interface (CA10)', async ({ page }) => {
    await addProduct(page, PRODUCTS.backpack, 5);
    const card = page.getByRole('article', { name: PRODUCTS.backpack.name });
    await expect(
      card.getByRole('button', { name: 'Adicionar ao carrinho' }),
    ).toBeDisabled();

    await openCart(page);
    await expect(
      page.getByRole('status', {
        name: `Quantidade de ${PRODUCTS.backpack.name}`,
      }),
    ).toHaveText('5');
    await expect(
      page.getByRole('button', {
        name: `Aumentar quantidade de ${PRODUCTS.backpack.name}`,
      }),
    ).toBeDisabled();
    await expect(page.getByText('Limite de 5 unidades por produto.')).toBeVisible();
  });

  test('CT-STR-02 bloqueia a 6ª unidade pela API (CA10)', async ({ request }) => {
    test.fail(
      true,
      'Bug conhecido: API retorna 200 ao receber quantidade 6, em vez de bloquear acima do limite.',
    );

    const { response, body } = await calculate(request, {
      itens: [{ produtoId: PRODUCTS.backpack.id, quantidade: 6 }],
    });

    expect(response.status()).toBe(422);
    expect(body.erro.codigo).toBe('QUANTIDADE_MAXIMA_EXCEDIDA');
  });

  test('CT-FUN-01 calcula frete e desconto abaixo do limite (CA01, CA07, CA08, CA09)', async ({ page }) => {
    await addProduct(page, PRODUCTS.backpack);
    await openCart(page);
    await applyCoupon(page, 'BEMVINDO10');

    await expect(page.getByText('Cupom BEMVINDO10 aplicado.')).toBeVisible();
    await expectSummary(page, 'Subtotal', 'R$ 100,00');
    await expectSummary(page, 'Desconto', 'R$ 10,00');
    await expectSummary(page, 'Frete', 'R$ 19,90');
    await expectSummary(page, 'Total', 'R$ 109,90');
    await expect(
      page.getByText('Faltam R$ 100,00 para o frete grátis.'),
    ).toBeVisible();
  });

  test('CT-FUN-02 concede frete grátis no limite exato de R$ 200 (CA06, CA08)', async ({ page }) => {
    test.fail(
      true,
      'Bug conhecido: em R$ 200,00 exatos a loja cobra frete e exibe “Faltam R$ 0,00”.',
    );

    await addProduct(page, PRODUCTS.backpack);
    await addProduct(page, PRODUCTS.bottle, 2);
    await openCart(page);
    await applyCoupon(page, 'BEMVINDO10');

    await expectSummary(page, 'Subtotal', 'R$ 200,00');
    await expectSummary(page, 'Desconto', 'R$ 20,00');
    await expectSummary(page, 'Frete', 'Grátis');
    await expectSummary(page, 'Total', 'R$ 180,00');
  });

  test('CT-FUN-03 exige remover o cupom antes de aplicar outro (CA05)', async ({ page }) => {
    await addProduct(page, PRODUCTS.backpack);
    await openCart(page);
    await applyCoupon(page, 'BEMVINDO10');

    await expect(page.getByText('Cupom BEMVINDO10 aplicado.')).toBeVisible();
    await expect(page.getByLabel('Cupom de desconto')).toHaveCount(0);

    await page.getByRole('button', { name: 'Remover cupom' }).click();
    await expect(page.getByLabel('Cupom de desconto')).toBeVisible();

    await applyCoupon(page, 'BEMVINDO10');
    await expect(page.getByText('Cupom BEMVINDO10 aplicado.')).toBeVisible();
    await expectSummary(page, 'Total', 'R$ 109,90');
  });

  test('CT-DAT-01 sanitiza espaços e caixa do cupom (CA02)', async ({ page }) => {
    await addProduct(page, PRODUCTS.backpack);
    await openCart(page);
    await applyCoupon(page, '  bEmViNdO10  ');

    await expect(page.getByText('Cupom BEMVINDO10 aplicado.')).toBeVisible();
    await expectSummary(page, 'Desconto', 'R$ 10,00');
    await expectSummary(page, 'Total', 'R$ 109,90');
  });

  test('CT-DAT-02 rejeita cupom inválido sem alterar valores (CA03)', async ({ page }) => {
    await addProduct(page, PRODUCTS.backpack);
    await openCart(page);
    await applyCoupon(page, 'CUPOMFALSO99');

    await expect(page.getByText('Cupom inválido.')).toBeVisible();
    await expectSummary(page, 'Subtotal', 'R$ 100,00');
    await expectSummary(page, 'Frete', 'R$ 19,90');
    await expectSummary(page, 'Total', 'R$ 119,90');
  });

  test('CT-DAT-03 mantém valores monetários com duas casas decimais (CA11)', async ({ page, request }) => {
    // O catálogo atual não possui produto de R$ 33,33; este teste automatiza a
    // regra verificável de formatação/arredondamento com a massa disponível e
    // deixa a limitação explícita para não fingir reprodução do cenário original.
    test.info().annotations.push({
      type: 'limitação de massa',
      description:
        'Produto de R$ 33,33 não existe no catálogo atual; validação feita com Camiseta Essencial.',
    });

    const { response, body } = await calculate(request, {
      itens: [{ produtoId: PRODUCTS.shirt.id, quantidade: 1 }],
      cupom: 'BEMVINDO10',
    });

    expect(response.status()).toBe(200);
    expect(body.subtotal).toBe(59.9);
    expect(body.desconto).toBe(5.99);
    expect(body.total).toBe(73.81);

    await addProduct(page, PRODUCTS.shirt);
    await openCart(page);
    await applyCoupon(page, 'BEMVINDO10');
    await expectSummary(page, 'Subtotal', 'R$ 59,90');
    await expectSummary(page, 'Desconto', 'R$ 5,99');
    await expectSummary(page, 'Total', 'R$ 73,81');
  });

  test('CT-PLA-01 mantém mensagens legíveis em viewport mobile (CA03, CA04, CA07)', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await addProduct(page, PRODUCTS.backpack);
    await openCart(page);
    await applyCoupon(page, 'CUPOMFALSO99');

    const invalid = page.getByText('Cupom inválido.');
    const missing = page.getByText('Faltam R$ 100,00 para o frete grátis.');
    await expect(invalid).toBeVisible();
    await expect(missing).toBeVisible();

    for (const locator of [invalid, missing]) {
      const box = await locator.boundingBox();
      expect(box).not.toBeNull();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(360);
    }
  });

  test('CT-OPE-01 revoga frete grátis ao cair abaixo do limite (CA06, CA07)', async ({ page }) => {
    await addProduct(page, PRODUCTS.backpack);
    await addProduct(page, PRODUCTS.bottle, 3);
    await openCart(page);

    await expectSummary(page, 'Subtotal', 'R$ 250,00');
    await expectSummary(page, 'Frete', 'Grátis');

    await page
      .getByRole('button', {
        name: `Diminuir quantidade de ${PRODUCTS.bottle.name}`,
      })
      .click();
    await page
      .getByRole('button', {
        name: `Diminuir quantidade de ${PRODUCTS.bottle.name}`,
      })
      .click();

    await expectSummary(page, 'Subtotal', 'R$ 150,00');
    await expectSummary(page, 'Frete', 'R$ 19,90');
    await expectSummary(page, 'Total', 'R$ 169,90');
    await expect(
      page.getByText('Faltam R$ 50,00 para o frete grátis.'),
    ).toBeVisible();
  });

  test('CT-TIM-01 rejeita cupom expirado sem alterar valores (CA04)', async ({ page }) => {
    await addProduct(page, PRODUCTS.backpack);
    await openCart(page);
    await applyCoupon(page, 'VERAO2026');

    await expect(page.getByText('Cupom expirado.')).toBeVisible();
    await expectSummary(page, 'Subtotal', 'R$ 100,00');
    await expectSummary(page, 'Frete', 'R$ 19,90');
    await expectSummary(page, 'Total', 'R$ 119,90');
  });
});
