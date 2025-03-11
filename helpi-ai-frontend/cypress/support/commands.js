// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
Cypress.Commands.add("login", (email, password) => {
  cy.intercept("POST", "https://api.dev.helpicams.com/api/v1/login").as(
    "postLogin"
  );

  cy.session([email, password], () => {
    cy.visit("/");
    cy.get(".block").find(".form-control").eq(0).type(email);
    cy.get(".block").find(".form-control").eq(1).type(password);
    cy.get("button[type=submit]").click();

    cy.wait("@postLogin").then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      const responseBody = interception.response.body;

      if (responseBody.first_login === true) {
        cy.get(".modal-header").should(
          "have.text",
          Cypress.env("changePasswordTxt")
        );
        cy.get(".modal-footer").find("button").click();
        for (let i = 0; i < 3; i++) {
          cy.get(".modal-body")
            .find(".mb-4")
            .eq(i)
            .find("span")
            .should("have.text", Cypress.env("requiredTxt"));
        }
        cy.get(".modal-header").find("button").click();
      } else {
        if (email === Cypress.env("ownerUserName")) {
          cy.wait(2000).location("pathname").should("eq", "/user-management");
        } else if (email === Cypress.env("supervisorUserName")) {
          cy.wait(2000).location("pathname").should("eq", "/camera-management");
        } else {
          cy.wait(2000).location("pathname").should("eq", "/hotel-management");
        }
      }
    });
  });
});
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
