export class BuildingPage {
  login(username, password) {
    cy.login(username, password);
    cy.visit("/");
    return this;
  }

  headerDateAssertion() {
    // Create a new Date object for the current date
    let today = new Date();

    // Define options for the toLocaleDateString method
    let options = { year: "numeric", month: "long", day: "numeric" };

    // Convert the date to the specified format
    let formattedDate = today.toLocaleDateString("en-US", options);

    cy.wait(2000)
      .get(".site-header")
      .find(".bg-background--light")
      .eq(0)
      .should("have.text", formattedDate);

    return this;
  }

  headerUserNameAssertion(text) {
    cy.get(".site-header")
      .find(".bg-background--light")
      .eq(1)
      .should("include.text", text);
    return this;
  }

  headerTxtPageAssertion(text) {
    cy.get(".site-body").find("h1").should("have.text", text);
    return this;
  }

  addbuilding() {
    cy.get(".d-md-flex").find("button").eq(2).click();
    return this;
  }

  stepValidator(text, stepNumber) {
    if (stepNumber != 4) {
      cy.get(".current_step").should("have.text", text);
    }
    return this;
  }

  requiredFieldCheckAtSteps(text) {
    cy.get(".d-flex").eq(2).find("button").click();
    cy.get(".mb-4").then(($ele) => {
      for (let i = 0; i < $ele.length; i++) {
        if ($ele.eq(i).find("sup")) {
          cy.get(".mb-4").find(".form-status").should("includes.text", text);
        }
      }
    });
    if (cy.get(".m-0")) {
      cy.get(".m-0");
    } else {
      cy.get(".mb-0").then(($ele) => {
        for (let i = 0; i < $ele.length; i++) {
          if ($ele.eq(i).find("sup")) {
            cy.get(".mb-0").find(".form-status").should("have.text", text);
          }
        }
      });
    }
    cy.wait(2000);
    return this;
  }

  requiredFieldCheckAtStep3(text) {
    cy.contains("button", "Submit").click();
    cy.get("button[type=button]").contains("+ Add Area").click();
    cy.contains("button", "Submit").click();
    cy.get(".mb-4").then(($ele) => {
      for (let i = 0; i < $ele.length; i++) {
        if ($ele.eq(i).find("sup")) {
          cy.get(".mb-4").find(".form-status").should("includes.text", text);
        }
      }
    });

    return this;
  }

  fillFormStep1(hotelName, hotelAddress) {
    cy.get(".form-control").eq(0).type(hotelName);
    cy.get(".form-control").eq(1).type(hotelAddress);
    cy.get(".d-flex").eq(2).find("button").click();

    return this;
  }

  fillFormStep2(
    primaryEmail,
    secondaryEmail,
    countryCode,
    phoneNumber,
    stepName
  ) {
    cy.get(".form-control").eq(0).type(primaryEmail);
    cy.get(".form-phone-input")
      .eq(0)
      .find(".PhoneInputCountrySelect")
      .select(countryCode);
    cy.get(".form-phone-input").eq(0).find(".PhoneInput").type(phoneNumber);
    cy.get(".d-flex").eq(2).find("button").click();

    cy.get(".steps").find("span").contains(stepName).click();
    cy.contains("label", "Secondary Email")
      .parent()
      .find("input")
      .type(secondaryEmail);
    cy.contains("label", "Secondary Phone No.")
      .parent()
      .find(".PhoneInputCountrySelect")
      .select(countryCode);
    cy.contains("label", "Secondary Phone No.")
      .parent()
      .find(".PhoneInput")
      .type(phoneNumber);
    cy.get(".d-flex").eq(2).find("button").click();

    return this;
  }

  fillFormStep3(
    roomNumber,
    roomDescription,
    otherRoomNumber,
    otherRoomDescription
  ) {
    cy.get(".form-control").eq(0).type(roomNumber);
    cy.get(".form-control").eq(1).type(roomDescription);
    cy.get(".form-control").eq(2).type(otherRoomNumber);
    cy.get(".form-control").eq(3).type(otherRoomDescription);
    cy.get("button[type=button]").contains("Delete").eq(0).click();
    cy.contains("button", "Submit").click();
    return this;
  }

  registrationCompleteAssertion(text, urlTxt) {
    cy.get(".d-flex").should("includes.text", text);
    cy.get(".d-flex")
      .find('a[href*="/hotel-management"]')
      .should("have.text", urlTxt);
    return this;
  }

  goBackToDashboard() {
    cy.get(".d-flex").find('a[href*="/hotel-management"]').click();
    return this;
  }

  expandTableFunction() {
    cy.wait(2000);
    cy.get(".expand-cell-header").click();
    cy.wait(2000);
    cy.get(".expand-cell-header").click();
    return this;
  }

  singleTableExpand() {
    cy.get(".expand-cell").eq(0).click();
    cy.wait(2000);
    cy.get(".expand-cell").eq(0).click();
    return this;
  }

  searchFunction(searchTxt) {
    cy.wait(2000).get(".d-md-flex").find(".form-control").type(searchTxt);
    return this;
  }

  searchValidation(text) {
    cy.wait(1000)
      .get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .should("includes.text", text);
    return this;
  }

  clearSearch() {
    cy.get(".d-md-flex")
      .find(".form-control")
      .then(() => {
        cy.get(".form-actions").click();
      });

    return this;
  }

  sortFunction() {
    cy.get(".d-flex").find("button").eq(0).click();
    cy.get(".dropdown-menu")
      .find(".dropdown-item")
      .its("length")
      .then((n) => {
        for (let i = 0; i < n; i++) {
          cy.get(".dropdown-menu").find(".dropdown-item").eq(i).click();
          cy.get(".d-flex").find("button").eq(0).click();
        }
        cy.get(".dropdown-menu")
          .find(".dropdown-item")
          .eq(n - n)
          .click();
      });
    return this;
  }

  filterFunction() {
    cy.get(".d-flex").find("button").eq(5).click();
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
          cy.wait(2000).get(".d-flex").find("button").eq(5).click();
        }
        cy.wait(2000).get(".d-md-flex").find("button").eq(5).click();
      });
    cy.wait(2000).get(".d-flex").find('.danger[type="button"]').click();
    return this;
  }

  editBuilding(buildingNameEditTxt, buildingAddressEditTxt) {
    cy.get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .then(() => {
        cy.wait(2000).get(".button-group").find("button").eq(0).click();
        cy.wait(2000);
        this.stepValidator("Place Info", 1);
        cy.get(".form-control").eq(0).clear().type(buildingNameEditTxt);
        cy.get(".form-control").eq(1).clear().type(buildingAddressEditTxt);
        cy.get(".d-flex").eq(1).find("button").click();
        this.stepValidator("Contact Info", 2);
        cy.get(".d-flex").eq(1).find("button").click();
        this.stepValidator("Area Details", 3);
        cy.get(".d-flex").find('button[type="submit"]').click();
      });
    return this;
  }

  editBuildingValidation(text) {
    cy.wait(1000)
      .get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .should("includes.text", text);
    return this;
  }

  deactivateBuilding(text, modalTxt) {
    cy.wait(2000)
      .get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .contains(text)
      .then(() => {
        cy.get("td").eq(5).find("button").eq(1).click();
        this.modalHeaderTextValidation(modalTxt);
        cy.get(".modal-footer").find("button").click();
      });
    return this;
  }

  modalHeaderTextValidation(text) {
    cy.get(".modal-title").contains(text);
    return this;
  }

  pagination() {
    // Function to click on the page number and handle dynamic pagination
    const clickPage = (index) => {
      cy.get(".react-bootstrap-table-paginate")
        .find("li")
        .eq(index)
        .then(($el) => {
          const text = $el.text();
          // Skip if the element is dots (...)
          if (text !== "...") {
            cy.wrap($el).click();
            cy.wait(500); // Adjust wait time if needed
          }
        });
    };

    cy.get(".react-bootstrap-table-paginate")
      .find("li")
      .its("length")
      .then((n) => {
        for (let i = 0; i < n; i++) {
          cy.get(".react-bootstrap-table-paginate")
            .find("li")
            .eq(i)
            .then(($el) => {
              const text = $el.text();
              // Handle 'Previous' button
              if (i === 0) {
                cy.wrap($el).should("have.class", "previous");
                if (!$el.hasClass("disabled")) {
                  clickPage(i);
                }
              }
              // Handle page numbers
              else if (i > 0 && i < n - 1) {
                if (text !== "...") {
                  cy.wrap($el).should("have.text", i.toString());
                  clickPage(i);
                }
              }
              // Handle 'Next' button
              else if (i === n - 1) {
                cy.wrap($el).should("have.class", "next");
                if (!$el.hasClass("disabled")) {
                  clickPage(i);
                }
              }
            });
        }
      });

    return this;
  }

  logout() {
    cy.wait(2000).get(".site-navigation").find(".button--signout").click();
    return this;
  }

  logoutValidation(imgLink) {
    cy.get("img.logo").should("have.attr", "src").should("includes", imgLink);
    return this;
  }
}
