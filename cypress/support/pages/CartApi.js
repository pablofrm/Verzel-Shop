class CartApi {
  calculate(payload) {
    return cy.request({
      method: 'POST',
      url: '/api/carrinho/calcular',
      body: payload,
      failOnStatusCode: false,
    });
  }
}

export default new CartApi();
