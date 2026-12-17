import 'cypress-mochawesome-reporter/register';

// Print do resultado de cada cenário, além do relatório HTML.
afterEach(function () {
  const title = this.currentTest.title
    .replace(/[^\wÀ-ÿ -]/g, '')
    .trim()
    .replace(/\s+/g, '-');
  cy.screenshot(`resultado-${title}`, { capture: 'viewport' });
});
