import { BuildingPage } from "../pageObjects/buildingPage.cy";
import { UserManagementPage } from "../pageObjects/userManagementPage.cy";

const buildingPage = new BuildingPage();
const userManagementPage = new UserManagementPage();

beforeEach(() => {
  buildingPage.login(
    Cypress.env("adminUserName"),
    Cypress.env("adminPassword")
  );
  userManagementPage.goToUserManagementPage();
  buildingPage.headerTxtPageAssertion(Cypress.env("ownerPageTxt"));
});

describe("User Management : Admin", () => {
  it("Landing page assertions", () => {
    buildingPage.headerDateAssertion();
    userManagementPage.tabValidationAdmin();
  });

  it("Go to User Management page", () => {
    userManagementPage.goToUserManagementPage();
    buildingPage.headerTxtPageAssertion(Cypress.env("ownerPageTxt"));
  });

  it("Add User - User Type Admin", () => {
    userManagementPage.addUser();
    buildingPage.stepValidator("User Info", 1, "user-management");
    buildingPage.requiredFieldCheckAtSteps(Cypress.env("requiredTxt"));
    userManagementPage.fillFormStep1(
      Cypress.env("dummyUserName"),
      Cypress.env("adminRole")
    );
    buildingPage.stepValidator("Personal Details", 2, "user-management");
    buildingPage.requiredFieldCheckAtSteps(Cypress.env("requiredTxt"));
    userManagementPage.fillFormStep2(
      Cypress.env("countryCode"),
      Cypress.env("phoneNumber")
    );
    buildingPage.stepValidator("Profile Picture", 3, "user-management");
    userManagementPage.uploadFile("SRK.jpg");
    userManagementPage.uploadFileValidation();
    userManagementPage.removeUploadedImg();
    userManagementPage.uploadFile("SRK.jpg");
    userManagementPage.submitForm();
    userManagementPage.goBackToDashboard();
    buildingPage.headerTxtPageAssertion(Cypress.env("ownerPageTxt"));
  });

  it("Add User - User Type Owner", () => {
    userManagementPage.addUser();
    buildingPage.stepValidator("User Info", 1, "user-management");
    buildingPage.requiredFieldCheckAtSteps(Cypress.env("requiredTxt"));
    userManagementPage.fillFormStep1(
      Cypress.env("dummyUserName"),
      Cypress.env("ownerRole")
    );
    userManagementPage.buildingNameValidator(Cypress.env("requiredTxt"));
    userManagementPage.selectBuildingName();
    userManagementPage.nextButtonClick();
    buildingPage.stepValidator("Personal Details", 2, "user-management");
    buildingPage.requiredFieldCheckAtSteps(Cypress.env("requiredTxt"));
    userManagementPage.fillFormStep2(
      Cypress.env("countryCode"),
      Cypress.env("phoneNumber")
    );
    buildingPage.stepValidator("Profile Picture", 3, "user-management");
    userManagementPage.uploadFile("SRK.jpg");
    userManagementPage.submitForm();
    userManagementPage.goBackToDashboard();
    buildingPage.headerTxtPageAssertion(Cypress.env("ownerPageTxt"));
  });

  it("Add User - User Type Supervisor", () => {
    userManagementPage.addUser();
    buildingPage.stepValidator("User Info", 1, "user-management");
    buildingPage.requiredFieldCheckAtSteps(Cypress.env("requiredTxt"));
    userManagementPage.fillFormStep1(
      Cypress.env("dummyUserName"),
      Cypress.env("supervisorRole")
    );
    userManagementPage.buildingNameValidator(Cypress.env("requiredTxt"));
    userManagementPage.selectBuildingName();
    userManagementPage.fillEmployeeID();
    userManagementPage.nextButtonClick();
    buildingPage.stepValidator("Personal Details", 2, "user-management");
    buildingPage.requiredFieldCheckAtSteps(Cypress.env("requiredTxt"));
    userManagementPage.fillFormStep2(
      Cypress.env("countryCode"),
      Cypress.env("phoneNumber")
    );
    buildingPage.stepValidator("Profile Picture", 3, "user-management");
    userManagementPage.uploadFile("SRK.jpg");
    userManagementPage.submitForm();
    userManagementPage.goBackToDashboard();
    buildingPage.headerTxtPageAssertion(Cypress.env("ownerPageTxt"));
  });

  it("Add User - User Type Helpee", () => {
    userManagementPage.addUser();
    buildingPage.stepValidator("User Info", 1, "user-management");
    buildingPage.requiredFieldCheckAtSteps(Cypress.env("requiredTxt"));
    userManagementPage.fillFormStep1(
      Cypress.env("dummyUserName"),
      Cypress.env("helpeeRole")
    );
    userManagementPage.buildingNameValidator(Cypress.env("requiredTxt"));
    userManagementPage.selectBuildingName();
    userManagementPage.fillEmployeeID();
    userManagementPage.nextButtonClick();
    buildingPage.stepValidator("Personal Details", 2, "user-management");
    buildingPage.requiredFieldCheckAtSteps(Cypress.env("requiredTxt"));
    userManagementPage.fillStep2ForHelpee(
      Cypress.env("countryCode"),
      Cypress.env("phoneNumber")
    );
    buildingPage.stepValidator("Profile Picture", 3, "user-management");
    userManagementPage.uploadFile("SRK.jpg");
    userManagementPage.submitForm();
    userManagementPage.goBackToDashboard();
    buildingPage.headerTxtPageAssertion(Cypress.env("ownerPageTxt"));
  });

  it("User Sort and Filter", () => {
    buildingPage.sortFunction();
    buildingPage.filterFunction();
  });

  it("User search", () => {
    buildingPage.searchFunction(Cypress.env("dummyUserName"));
    buildingPage.searchValidation(Cypress.env("dummyUserName"));
    buildingPage.clearSearch();
  });

  it("Edit User", () => {
    buildingPage.searchFunction(Cypress.env("dummyUserName"));
    userManagementPage.editUser(Cypress.env("editedUserName"));
    buildingPage.searchFunction(Cypress.env("editedUserName"));
    buildingPage.searchValidation(Cypress.env("editedUserName"));
    buildingPage.clearSearch();
  });

  after(() => {
    buildingPage.logout();
    buildingPage.logoutValidation(Cypress.env("logoutPageTxt"));
  });
});
