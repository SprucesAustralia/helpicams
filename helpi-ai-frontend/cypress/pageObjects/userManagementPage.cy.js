import { v4 as uuidv4 } from "uuid";
import { BuildingPage } from "../pageObjects/buildingPage.cy";
const buildingPage = new BuildingPage();
export class UserManagementPage {
  tabValidationAdmin() {
    cy.get(".site-navigation")
      .find("li a")
      .its("length")
      .then((n) => {
        for (let i = 0; i < n; i++) {
          if (i === 0) {
            cy.get(".site-navigation")
              .find("li a")
              .eq(i)
              .should("have.attr", "href", "/camera-management");
          }
          if (i === 1) {
            cy.get(".site-navigation")
              .find("li a")
              .eq(i)
              .should("have.attr", "href", "/user-management");
          }
          if (i === 2) {
            cy.get(".site-navigation")
              .find("li a")
              .eq(i)
              .should("have.attr", "href", "/hotel-management");
          } else if (i === 3) {
            cy.get(".site-navigation")
              .find("li a")
              .eq(i)
              .should("have.attr", "href", "/task");
          } else if (i === 4) {
            cy.get(".site-navigation")
              .find("li a")
              .eq(i)
              .should("have.attr", "href", "/task-assignment");
          }
        }
      });
    return this;
  }

  tabValidationOwner() {
    cy.get(".site-navigation")
      .find("li a")
      .its("length")
      .then((n) => {
        for (let i = 0; i < n; i++) {
          if (i === 0) {
            cy.get(".site-navigation")
              .find("li a")
              .eq(i)
              .should("have.attr", "href", "/camera-management");
          } else if (i === 1) {
            cy.get(".site-navigation")
              .find("li a")
              .eq(i)
              .should("have.attr", "href", "/user-management");
          } else if (i === 2) {
            cy.get(".site-navigation")
              .find("li a")
              .eq(i)
              .should("have.attr", "href", "/hotel-management");
          } else if (i === 3) {
            cy.get(".site-navigation")
              .find("li a")
              .eq(i)
              .should("have.attr", "href", "/task");
          } else if (i === 4) {
            cy.get(".site-navigation")
              .find("li a")
              .eq(i)
              .should("have.attr", "href", "/task-assignment");
          }
        }
      });
    return this;
  }

  goToUserManagementPage() {
    cy.wait(2000)
      .get(".site-navigation")
      .find("li a")
      .eq(1)
      .should("have.attr", "href", "/user-management")
      .click();
    return this;
  }

  addUser() {
    cy.get(".d-md-flex").find("button").contains("+ Add User").click();

    return this;
  }

  fillFormStep1(userName, userRole) {
    cy.get(".form-control").type(userName);
    cy.get(".react-select__control")
      .click()
      .then(() => cy.get(".react-select__option").contains(userRole).click());
    cy.get(".d-flex").eq(2).find("button").click();
    return this;
  }

  fillFormStep2(countryCode, phoneNumber) {
    let uuid = uuidv4();
    let id = uuid.split("-").pop();
    let userEmail = `${id}@mailinator.com`;
    cy.get(".form-control").eq(0).type(userEmail);
    cy.get(".form-phone-input")
      .find(".PhoneInputCountrySelect")
      .select(countryCode);
    cy.get(".form-phone-input").find(".PhoneInput").type(phoneNumber);
    cy.get(".form-floating").eq(1).find(".form-actions").click();
    cy.get(".form-floating")
      .eq(1)
      .find(".form-actions")
      .find("span")
      .eq(0)
      .click();
    this.passwordValidation();
    this.checkBoxValidation();
    cy.get(".d-flex").eq(2).find("button").click();
    return this;
  }

  passwordValidation() {
    cy.get(".form-control")
      .eq(1)
      .invoke("val")
      .then((passwordValue) => {
        const length = passwordValue.length;
        expect(length).to.be.greaterThan(7);
      });

    cy.get(".form-control").eq(1).click().clear().type("abc");
    cy.get(".form-status").should("have.text", Cypress.env("passTxt"));
    cy.get(".form-control")
      .eq(1)
      .click()
      .clear()
      .type(Cypress.env("dummyPassword"));
    return this;
  }

  checkBoxValidation() {
    cy.get(".form-checkbox")
      .find("span")
      .should(
        "have.css",
        "background",
        "rgb(46, 90, 118) none repeat scroll 0% 0% / auto padding-box border-box"
      );
    cy.get(".form-checkbox").click();
    cy.get(".form-checkbox")
      .find("span")
      .should(
        "have.css",
        "background",
        "rgb(255, 255, 255) none repeat scroll 0% 0% / auto padding-box border-box"
      );
    return this;
  }

  uploadFile(fileName) {
    cy.get(".upload > input[type=file]").selectFile(
      "cypress/fixtures/" + fileName
    );
    return this;
  }

  uploadFileValidation() {
    cy.wait(2000)
      .get(".avatar")
      .find("img")
      .should("have.attr", "src")
      .and(
        "includes",
        "https://helpiai-images.s3.ap-southeast-2.amazonaws.com/srk.jpg"
      );
    return this;
  }

  removeUploadedImg() {
    cy.get(".upload").find("button").click();
    cy.get(".mb-1").should("have.text", "Choose a file or drag & drop it here");
    return this;
  }

  submitForm() {
    cy.wait(2000).get('.button[type="submit"]').click();
    cy.get(".current_step").should(
      "have.text",
      Cypress.env("registrationCompletedTxt")
    );
    cy.get(".mb-1").should("have.text", Cypress.env("registrationCompleteTxt"));
    return this;
  }

  goBackToDashboard() {
    cy.get(".site-navigation").find('a[href*="/user-management"]').click();
    return this;
  }

  editUser(editedUserName) {
    cy.wait(2000)
      .get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .find("button")
      .eq(0)
      .click();
    cy.wait(5000);
    buildingPage.stepValidator("User Info", 1, "user-management");
    cy.get(".form-control").eq(0).clear().type(editedUserName);
    cy.get(".d-flex").eq(1).find("button").click();
    buildingPage.stepValidator("Personal Details", 2, "user-management");
    cy.get(".d-flex").eq(1).find("button").click();
    buildingPage.stepValidator("Profile Picture", 3, "user-management");
    cy.get(".d-flex").find('button[type="submit"]').click();

    return this;
  }

  buildingNameValidator(text) {
    cy.get(".mb-4").find(".form-status").should("have.text", text);
    return this;
  }

  selectBuildingName() {
    cy.get(".react-select__value-container").eq(1).click();
    cy.get(".react-select__option").first().click();

    return this;
  }

  nextButtonClick() {
    cy.get(".d-flex").eq(2).find("button").click();
    return this;
  }

  fillEmployeeID() {
    let uuid = uuidv4();
    let id = uuid.split("-").pop();
    cy.get(".form-control").eq(1).clear().type(id);
    return this;
  }

  fillStep2ForHelpee(countryCode, phoneNumber) {
    let uuid = uuidv4();
    let id = uuid.split("-").pop();
    let userEmail = `${id}@mailinator.com`;
    cy.get(".form-control").eq(0).type(userEmail);
    cy.get(".form-phone-input")
      .find(".PhoneInputCountrySelect")
      .select(countryCode);
    cy.get(".form-phone-input").find(".PhoneInput").type(phoneNumber);
    cy.get(".d-flex").eq(2).find("button").click();

    return this;
  }

  goToTaskTab() {
    cy.wait(3000)
      .get('a[href="/task"]')
      .then(($links) => {
        if ($links.length === 1) {
          cy.wrap($links).click();
        } else {
          cy.wrap($links).each(($link) => {
            if ($link.text().trim() === "/task") {
              cy.wrap($link).click();
            }
          });
        }
      });

    return this;
  }

  createTask(
    text,
    requiredTxt,
    buildingName,
    text501,
    text500,
    requiredCharTxt
  ) {
    cy.get(".d-md-flex").find("button").contains("+ Add Task").click();
    this.taskModalValidation(text, requiredTxt);
    this.fillCreateTaskForm(buildingName);
    this.characters500Validation(text501, text500, requiredCharTxt);
    cy.get(".modal-footer").find("button").click();
    return this;
  }

  taskModalValidation(text, requiredTxt) {
    cy.get(".modal-header").should("have.text", text);
    cy.get(".modal-footer").find("button").click();
    cy.get(".modal-content")
      .find(".mb-4")
      .then(($ele) => {
        for (let i = 0; i < $ele.length; i++) {
          cy.wrap($ele)
            .eq(i)
            .find(".form-status")
            .should("have.text", requiredTxt);
        }
      });

    cy.get(".modal-content")
      .find(".m-0")
      .find("span")
      .should("have.text", requiredTxt);

    return this;
  }

  fillCreateTaskForm(buildingName) {
    cy.get(".modal-content")
      .find(".react-select__value-container")
      .its("length")
      .then((n) => {
        for (let i = 0; i < n; i++) {
          cy.get(".react-select__value-container").eq(i).click();
          if (i === 0) {
            cy.wait(2000)
              .get(".react-select__option")
              .contains(buildingName)
              .click();
          } else {
            cy.wait(2000).get(".react-select__option").first().click();
          }
        }
      });

    return this;
  }

  characters500Validation(text501, text500, requiredCharTxt) {
    cy.get(".modal-content").find(".form-textarea").clear().type(text501);
    cy.get(".modal-content")
      .find(".m-0")
      .find("span")
      .should("have.text", requiredCharTxt);
    cy.wait(2000);
    cy.get(".modal-content").find(".form-textarea").clear().type(text500);
    cy.get(".modal-content").find(".m-0").should("not.have.class", "span");
    return this;
  }

  editTask(wordToCheck) {
    cy.wait(2000)
      .get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .find("td")
      .eq(4)
      .click();
    cy.get(".modal-content")
      .find(".form-textarea")
      .focus()
      .type("{backspace}".repeat(9));
    cy.get(".modal-content")
      .find(".form-textarea")
      .invoke("val")
      .then((text) => {
        expect(text.endsWith(wordToCheck)).to.be.false;
      });
    cy.get(".modal-footer").find("button").click();
    return this;
  }
}
