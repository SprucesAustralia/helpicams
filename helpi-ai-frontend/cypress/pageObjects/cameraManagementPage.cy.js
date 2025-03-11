export class CameraManagementPage {
  addCameraFormValidation(reqTxt) {
    cy.get(".d-lg-flex ").find("button").click();
    cy.get(".d-flex").find('button[type="submit"]').click();
    cy.get(".mb-4").eq(2).find("span").should("have.text", reqTxt);
    cy.get(".mb-4").eq(3).find("span").should("have.text", reqTxt);
    cy.get(".mb-0").eq(0).find("span").should("have.text", reqTxt);

    return this;
  }
  addCamera(text, camName, camNo) {
    cy.get(".text-center").should("have.text", text);
    cy.get(".form-control").eq(0).click().type(camName);
    cy.get(".react-select__value-container").eq(0).click();
    cy.get(".react-select__option").first().click();
    cy.get(".react-select__value-container").eq(1).click();
    cy.get(".react-select__option").first().click();
    cy.get(".form-control").eq(1).click().type(camNo);
    cy.get(".d-flex").find('button[type="submit"]').click();
    return this;
  }

  txtValidationQRCode(text, qrTxt) {
    cy.get(".text-center").eq(0).should("have.text", text);
    cy.get(".flex-column").eq(0).should("have.text", qrTxt);
    cy.get(".site-header").find("button").eq(0).click();
    return this;
  }

  goToRegActiveCams() {
    cy.visit("/camera-management/registered-cameras");
    return this;
  }

  sortCameras() {
    cy.get(".d-flex").find("button").eq(1).click();
    cy.get(".dropdown-menu")
      .find(".dropdown-item")
      .its("length")
      .then((n) => {
        for (let i = 0; i < n; i++) {
          cy.get(".dropdown-menu").find(".dropdown-item").eq(i).click();
          cy.get(".d-flex").find("button").eq(1).click();
        }
        cy.get(".dropdown-menu")
          .find(".dropdown-item")
          .eq(n - n)
          .click();
      });
    return this;
  }

  filterCameras() {
    cy.get(".d-flex").find("button").eq(6).click();
    cy.get(".dropdown-menu")
      .find(".dropdown-item")
      .its("length")
      .then((n) => {
        for (let i = n - 1; i > 3; i--) {
          cy.wait(2000)
            .get(".dropdown-menu")
            .find(".dropdown-item")
            .eq(i)
            .click();
          cy.wait(2000).get(".d-flex").find("button").eq(6).click();
        }
        cy.wait(2000).get(".d-md-flex").find("button").eq(6).click();
      });
    cy.wait(2000).get(".d-flex").find('.danger[type="button"]').click();
    return this;
  }

  titleTxtValidation(text) {
    cy.get(".site-body").find("h1").should("have.text", text);
    return this;
  }

  goToInUseCams() {
    cy.visit("/camera-management/lists?type=active");
    return this;
  }

  headerTxtValidation(text) {
    cy.get(".site-header").should("include.text", text);
    return this;
  }

  goToSOSCams() {
    cy.visit("/camera-management/lists?type=sos");
    return this;
  }

  regCamView() {
    cy.wait(5000)
      .get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .find("button")
      .eq(0)
      .click();
    cy.get(".site-navigation").find("li").eq(0).click();

    return this;
  }

  regCamEdit(text) {
    cy.get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .find("button")
      .eq(1)
      .click();
    cy.get(".modal-body").find(".form-control").click().clear().type(text);
    cy.get(".modal-footer").find("button").click();
    return this;
  }

  deactivateCameraValidation(text) {
    cy.get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .find("button")
      .eq(2)
      .click();
    cy.get(".modal-header").should("have.text", text);
    cy.get(".modal-header").find("button").click();
    return this;
  }

  goToInfoPage(text) {
    cy.get(".site-navigation").find(".button--info").click();
    cy.get(".text-center").should("include.text", text);
    return this;
  }
}
