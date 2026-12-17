const SUMMARY_KEYS = {
  Subtotal: 'subtotal',
  Desconto: 'desconto',
  Frete: 'frete',
  Total: 'total',
};

class CartPage {
  couponLabel() {
    return cy.contains('label', 'Cupom de desconto');
  }

  couponInput() {
    return this.couponLabel().then(($label) => {
      const inputId = $label.attr('for');
      if (inputId) {
        return cy.get(`#${CSS.escape(inputId)}`);
      }
      return cy.wrap($label).parent().find('input').first();
    });
  }

  applyCoupon(coupon) {
    this.couponInput().clear().type(coupon);
    cy.contains('button', 'Aplicar cupom').click();
    return this;
  }

  removeCoupon() {
    cy.contains('button', 'Remover cupom').click();
    return this;
  }

  expectCouponInputVisible() {
    this.couponLabel().should('be.visible');
    return this;
  }

  expectCouponInputAbsent() {
    cy.contains('label', 'Cupom de desconto').should('not.exist');
    return this;
  }

  expectSummary(term, value) {
    cy.get(`dd[data-valor="${SUMMARY_KEYS[term]}"]`).should(
      'contain.text',
      value,
    );
    return this;
  }

  expectMessage(message) {
    cy.contains(message).should('be.visible');
    return this;
  }

  expectQuantity(productName, quantity) {
    cy.get(`[role="status"][aria-label="Quantidade de ${productName}"]`).should(
      'have.text',
      String(quantity),
    );
    return this;
  }

  increaseQuantity(productName) {
    cy.get(`button[aria-label="Aumentar quantidade de ${productName}"]`).click();
    return this;
  }

  decreaseQuantity(productName) {
    cy.get(`button[aria-label="Diminuir quantidade de ${productName}"]`).click();
    return this;
  }

  expectIncreaseDisabled(productName) {
    cy.get(
      `button[aria-label="Aumentar quantidade de ${productName}"]`,
    ).should('be.disabled');
    return this;
  }

  expectMessageWithinViewport(message, viewportWidth) {
    cy.contains(message)
      .should('be.visible')
      .then(($element) => {
        const rect = $element[0].getBoundingClientRect();
        expect(rect.left).to.be.at.least(0);
        expect(rect.right).to.be.at.most(viewportWidth);
      });
    return this;
  }
}

export default new CartPage();
