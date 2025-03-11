import { BuildingPage } from "../pageObjects/buildingPage.cy";

const buildingPage = new BuildingPage();

beforeEach(() => {
  buildingPage.login(Cypress.env("userName"), Cypress.env("password"));
});

describe("Building Registration and Edit", () => {
  it("Go to Building page", () => {
    buildingPage.headerDateAssertion();
    buildingPage.headerUserNameAssertion(Cypress.env("user"));
    buildingPage.headerTxtPageAssertion(Cypress.env("adminPageTxt"));
  });
  it("Add Building", () => {
    buildingPage.addbuilding();
    buildingPage.stepValidator("Place Info", 1);
    buildingPage.requiredFieldCheckAtSteps(Cypress.env("requiredTxt"));
    buildingPage.fillFormStep1(
      Cypress.env("buildingName"),
      Cypress.env("buildingAddress")
    );
    buildingPage.stepValidator("Contact Info", 2);
    buildingPage.requiredFieldCheckAtSteps(Cypress.env("requiredTxt"));
    buildingPage.fillFormStep2(
      Cypress.env("testEmail"),
      Cypress.env("testEmail"),
      Cypress.env("countryCode"),
      Cypress.env("phoneNumber"),
      "Contact Info"
    );
    buildingPage.stepValidator("Area Details", 3);
    buildingPage.requiredFieldCheckAtStep3(Cypress.env("requiredTxt"));
    buildingPage.fillFormStep3(
      Cypress.env("otherRoomNumber"),
      Cypress.env("otherRoomDescription"),
      Cypress.env("roomNumber"),
      Cypress.env("roomDescription")
    );
    buildingPage.stepValidator("Registration Completed", 4, "hotel-management");
    buildingPage.registrationCompleteAssertion(
      Cypress.env("registrationCompleteTxt"),
      Cypress.env("urlTxt")
    );
    buildingPage.goBackToDashboard();
    buildingPage.headerTxtPageAssertion(Cypress.env("adminPageTxt"));
  });

  it("Expand Buildings", () => {
    buildingPage.expandTableFunction();
    buildingPage.singleTableExpand();
  });

  it("Search Building", () => {
    buildingPage.searchFunction(Cypress.env("buildingName"));
    buildingPage.searchValidation(Cypress.env("buildingName"));
    buildingPage.clearSearch();
    buildingPage.sortFunction();
    buildingPage.filterFunction();
  });

  it("Edit Building", () => {
    buildingPage.editBuilding(
      Cypress.env("buildingNameEdited"),
      Cypress.env("buildingAddressEdited")
    );
    buildingPage.editBuildingValidation(Cypress.env("buildingNameEdited"));
  });

  it("Deactivate Building", () => {
    buildingPage.searchFunction(Cypress.env("buildingNameEdited"));
    buildingPage.deactivateBuilding(
      Cypress.env("buildingNameEdited"),
      Cypress.env("modalTitleTxt")
    );
  });

  after(() => {
    buildingPage.logout();
    buildingPage.logoutValidation(Cypress.env("logoutPageTxt"));
  });
});
