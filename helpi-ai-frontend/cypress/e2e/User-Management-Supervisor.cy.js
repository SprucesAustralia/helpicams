import { BuildingPage } from "../pageObjects/buildingPage.cy";
import { CameraManagementPage } from "../pageObjects/cameraManagementPage.cy";
import { UserManagementPage } from "../pageObjects/userManagementPage.cy";

const buildingPage = new BuildingPage();
const userManagementPage = new UserManagementPage();
const cameraManagementPage = new CameraManagementPage();

beforeEach(() => {
  buildingPage.login(
    Cypress.env("supervisorUserName"),
    Cypress.env("supervisorPassword")
  );
});

describe("User Management : Supervisor", () => {
  it("Go to Camera Management page", () => {
    buildingPage.headerDateAssertion();
    buildingPage.headerUserNameAssertion(Cypress.env("supervisorName"));
  });

  it("Add Camera", () => {
    cameraManagementPage.addCameraFormValidation(Cypress.env("requiredTxt"));
    cameraManagementPage.addCamera(
      Cypress.env("cameraDetails"),
      Cypress.env("cameraName"),
      "25481"
    );
    cameraManagementPage.txtValidationQRCode(
      Cypress.env("qrTxt"),
      Cypress.env("qrCodeTxt")
    );
  });

  it("Search-Sort-Filter-Expand Camera", () => {
    cameraManagementPage.goToRegActiveCams();
    buildingPage.searchFunction(Cypress.env("cameraName"));
    buildingPage.searchValidation(Cypress.env("cameraName"));
    buildingPage.clearSearch();
    cameraManagementPage.sortCameras();
    cameraManagementPage.filterCameras();
    buildingPage.expandTableFunction();
    buildingPage.singleTableExpand();
  });

  it("Go to Registered Cameras Page and Text Validation", () => {
    cameraManagementPage.goToRegActiveCams();
    cameraManagementPage.titleTxtValidation(Cypress.env("regCamsTxt"));
  });
  it("Go to In-Use Cameras Page and Text Validation", () => {
    cameraManagementPage.goToInUseCams();
    cameraManagementPage.headerTxtValidation(Cypress.env("inUseCamsTxt"));
  });
  it("Go to SOS Cameras Page and Text Validation", () => {
    cameraManagementPage.goToSOSCams();
    cameraManagementPage.headerTxtValidation(Cypress.env("sosTxt"));
  });

  it("Camera Operations", () => {
    cameraManagementPage.goToRegActiveCams();
    buildingPage.searchFunction(Cypress.env("cameraName"));
    cameraManagementPage.regCamView();
    cameraManagementPage.goToRegActiveCams();
    buildingPage.searchFunction(Cypress.env("cameraName"));
    cameraManagementPage.regCamEdit(Cypress.env("cameraName"));
    cameraManagementPage.deactivateCameraValidation(
      Cypress.env("modalTitleTxt")
    );
  });

  it("Info Page", () => {
    cameraManagementPage.goToInfoPage(Cypress.env("infoTxt"));
  });

  after(() => {
    buildingPage.logout();
    buildingPage.logoutValidation(Cypress.env("logoutPageTxt"));
  });
});
