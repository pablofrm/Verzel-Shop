class ProductsPage {
  visit() {
    cy.visit('/');
    return this;
  }

  productCard(productName) {
    return cy.contains('article', productName);
  }

  expectProductVisible(productName) {
    this.productCard(productName).should('be.visible');
    return this;
  }

  addProduct(productName, times = 1) {
    for (let i = 0; i < times; i += 1) {
      this.productCard(productName)
        .contains('button', 'Adicionar ao carrinho')
        .click();
    }
    return this;
  }

  expectAddButtonDisabled(productName) {
    this.productCard(productName)
      .contains('button', 'Adicionar ao carrinho')
      .should('be.disabled');
    return this;
  }

  openCart() {
    cy.get('a[href="/carrinho"]').click();
    cy.contains('h1, h2', 'Carrinho').should('be.visible');
    return this;
  }
}

export default new ProductsPage();
