import { BuildingPage } from "../pageObjects/buildingPage.cy";
import { TaskAssignmentPage } from "../pageObjects/taskAssignmentPage.cy";
import { UserManagementPage } from "../pageObjects/userManagementPage.cy";

const buildingPage = new BuildingPage();
const userManagementPage = new UserManagementPage();
const taskAssignmentPage = new TaskAssignmentPage();

beforeEach(() => {
  buildingPage.login(
    Cypress.env("ownerUserName"),
    Cypress.env("ownerPassword")
  );
});

describe("User Management : Owner", () => {
  it("Go to User Management page", () => {
    buildingPage.headerDateAssertion();
    buildingPage.headerUserNameAssertion(Cypress.env("ownerName"));
    buildingPage.headerTxtPageAssertion(Cypress.env("ownerPageTxt"));
    userManagementPage.tabValidationOwner();
  });

  it("Go to Task page", () => {
    userManagementPage.goToTaskTab();
  });

  it("Create Task", () => {
    userManagementPage.goToTaskTab();
    userManagementPage.createTask(
      "Add Task",
      Cypress.env("requiredTxt"),
      "Test Building Saikat",
      Cypress.env("501CharacterTxt"),
      Cypress.env("500CharacterTxt"),
      Cypress.env("500CharReqTxt")
    );
  });

  it("Search-Sort-Filter-Expand Task", () => {
    userManagementPage.goToTaskTab();
    buildingPage.searchFunction("Palash");
    buildingPage.searchValidation("Palash");
    buildingPage.clearSearch();
    buildingPage.sortFunction();
    buildingPage.filterFunction();
    buildingPage.expandTableFunction();
    buildingPage.singleTableExpand();
  });

  it("Edit Task", () => {
    userManagementPage.goToTaskTab();
    buildingPage.searchFunction("Palash");
    userManagementPage.editTask("printing");
    buildingPage.clearSearch();
  });

  it("Go to Task Assignment Page", () => {
    taskAssignmentPage.goToTaskAssignmentPage();
  });

  it("Assign Task", () => {
    taskAssignmentPage.goToTaskAssignmentPage();
    taskAssignmentPage.assignTask();
    taskAssignmentPage.requiredFieldCheck(
      Cypress.env("requiredTxt"),
      Cypress.env("noteTxt")
    );
    taskAssignmentPage.fillAssignTaskForm("001", Cypress.env("dummySubArea"));
    userManagementPage.characters500Validation(
      Cypress.env("501CharacterTxt"),
      Cypress.env("500CharacterTxt"),
      Cypress.env("500CharReqTxt")
    );
    taskAssignmentPage.saveButtonClick();
  });

  it("Search-Sort-Filter Task Assignment", () => {
    taskAssignmentPage.goToTaskAssignmentPage();
    taskAssignmentPage.taskAssignmentSearchFunction("Palash");
    buildingPage.searchValidation("Palash");
    taskAssignmentPage.clearTaskAssignmentSearch();
    taskAssignmentPage.taskAssignmentSortFunction();
  });

  it("Edit Task Assignment", () => {
    taskAssignmentPage.goToTaskAssignmentPage();
    taskAssignmentPage.taskAssignmentSearchFunction("Palash");
    taskAssignmentPage.editAssignTask("369");
    taskAssignmentPage.editValidation("369");
    taskAssignmentPage.clearTaskAssignmentSearch();
  });

  it("Select Start and End Time and Export as CSV", () => {
    taskAssignmentPage.goToTaskAssignmentPage();
    taskAssignmentPage.taskAssignmentSearchFunction("Palash");
    taskAssignmentPage.selectStartEndTime(Cypress.env("startEndTimeModalTxt"));
    taskAssignmentPage.saveButtonClick();
    taskAssignmentPage.switchToComplete();
    taskAssignmentPage.completeValidation("Palash");
    taskAssignmentPage.exportCSV(Cypress.env("exportCSVTxt"));
    taskAssignmentPage.clearStartEndTime();
    taskAssignmentPage.clearTaskAssignmentSearch();
    taskAssignmentPage.taskAssignmentFilterFunction();
  });

  after(() => {
    buildingPage.logout();
    buildingPage.logoutValidation(Cypress.env("logoutPageTxt"));
  });
});
