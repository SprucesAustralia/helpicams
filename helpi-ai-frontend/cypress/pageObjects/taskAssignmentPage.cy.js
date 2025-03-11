export class TaskAssignmentPage {
  goToTaskAssignmentPage() {
    cy.get(".site-navigation")
      .find("li a")
      .eq(4)
      .should("have.attr", "href", "/task-assignment")
      .click();
    return this;
  }

  assignTask() {
    cy.get(".d-md-flex").find("button").contains("Assign Task").click();
    return this;
  }

  saveButtonClick() {
    cy.get(".modal-footer").find("button").contains("Save").click();
    return this;
  }

  saveAndAddMoreButtonClick() {
    cy.get(".modal-footer")
      .find("button")
      .contains("Save and Add More")
      .click();
    return this;
  }

  requiredFieldCheck(text, noteTxt) {
    this.saveButtonClick();
    for (let i = 0; i < 3; i++) {
      cy.get(".mb-4").find(".form-status").should("includes.text", text);
    }
    cy.get(".mb-4")
      .eq(4)
      .find(".form-status")
      .eq(0)
      .invoke("text")
      .then((txt) => expect(txt).to.equal(noteTxt));

    return this;
  }

  formatDate(date, offset = 0) {
    let day, month, year;
    const d = new Date(date);

    const daysInCurrentMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth() + 1,
      0
    ).getDate();

    if (d.getDate() + offset > daysInCurrentMonth) {
      day = "01";
      month = d.getMonth() + 2;
      if (month > 12) {
        month = "01";
        year = d.getFullYear() + 1;
      } else {
        year = d.getFullYear();
      }
    } else {
      day = d.getDate() + offset;
      month = d.getMonth() + 1;
      year = d.getFullYear();
    }

    if (month.length < 2) {
      month = "0" + month;
    }
    if (day.length < 2) {
      day = "0" + day;
    }

    return [month, day, year].join("/");
  }
  fillAssignTaskForm(roomNo, subArea, txt501, txt500) {
    cy.get(".react-select__value-container").eq(0).click();
    cy.wait(2000).get(".react-select__option").eq(2).click();
    cy.get(".react-datepicker__input-container").click();
    const date = new Date();
    const formatedDate = this.formatDate(date);
    cy.get(".react-datepicker__input-container").type(formatedDate);
    cy.get(".modal-header").click();
    cy.get(".react-select__value-container").eq(1).click();
    cy.wait(2000).get(".react-select__option").first().click();
    cy.get(".form-control").eq(1).click().clear().type(roomNo);
    cy.get(".form-control").eq(2).click().clear().type(subArea);
    cy.get(".react-select__value-container").eq(2).click();
    cy.wait(2000).get(".react-select__option").last().click();

    return this;
  }

  editAssignTask(roomNo) {
    cy.wait(1000)
      .get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .find("td")
      .find("button")
      .eq(0)
      .click();
    cy.wait(2000).get(".form-control").eq(1).click().clear().type(roomNo);
    cy.get(".modal-footer").find("button").click();
    return this;
  }

  editValidation(text) {
    cy.wait(1000)
      .get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .should("includes.text", text);
    return this;
  }

  startEndTimeModalValidation(text) {
    cy.get(".modal-header").should("have.text", text);
    return this;
  }

  selectStartEndTime(text) {
    cy.wait(1000)
      .get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .find("td")
      .find("button")
      .eq(1)
      .click();
    this.startEndTimeModalValidation(text);
    const date = new Date();
    const formatedStartDate = this.formatDate(date);
    cy.wait(2000)
      .get(".react-datepicker__input-container")
      .eq(0)
      .click()
      .type(formatedStartDate);
    cy.get(".modal-header").click();
    const formatedEndDate = this.formatDate(date, 1);
    cy.wait(2000)
      .get(".react-datepicker__input-container")
      .eq(1)
      .click()
      .type(formatedEndDate);
    cy.get(".modal-header").click();
    return this;
  }

  switchToComplete() {
    cy.get(".d-md-flex").find("button").eq(1).click();
    cy.get(".dropdown-item").eq(0).click();
    return this;
  }

  completeValidation(text) {
    cy.wait(1000)
      .get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .should("includes.text", text);
    return this;
  }

  clearStartEndTime() {
    cy.wait(1000)
      .get(".react-bootstrap-table")
      .find("tr")
      .eq(1)
      .find("td")
      .find("button")
      .eq(1)
      .click();
    cy.wait(2000)
      .get(".react-datepicker__input-container")
      .eq(0)
      .click()
      .type("{backspace}".repeat(20));
    cy.get(".modal-header").click();
    cy.wait(2000)
      .get(".react-datepicker__input-container")
      .eq(1)
      .click()
      .type("{backspace}".repeat(20));
    cy.get(".modal-header").click();
    cy.get(".modal-footer").find("button").click();
    return this;
  }

  clearFilter() {
    cy.get(".d-md-flex").find('.danger[type="button"]').click();
    return this;
  }

  taskAssignmentSearchFunction(searchTxt) {
    cy.get(".d-lg-flex").find(".form-control").type(searchTxt);

    return this;
  }

  clearTaskAssignmentSearch() {
    cy.get(".d-lg-flex").find(".form-control").clear();
    return this;
  }
  taskAssignmentFilterFunction() {
    cy.get(".d-lg-flex").find(".d-md-flex").find("button").eq(1).click();
    cy.get(".dropdown-item").eq(0).click();
    cy.get(".d-lg-flex")
      .find(".d-md-flex")
      .find('.danger[type="button"]')
      .click();

    return this;
  }

  taskAssignmentSortFunction() {
    cy.get(".d-lg-flex").find("button").eq(0).click();
    cy.get(".dropdown-menu")
      .find(".dropdown-item")
      .its("length")
      .then((n) => {
        for (let i = 0; i < n; i++) {
          cy.get(".dropdown-menu").find(".dropdown-item").eq(i).click();
          cy.get(".d-lg-flex").find("button").eq(0).click();
        }
        cy.get(".dropdown-menu")
          .find(".dropdown-item")
          .eq(n - n)
          .click();
      });
    return this;
  }

  exportCSVModalValidation(text) {
    cy.get(".modal-header").should("have.text", text);
    return this;
  }

  exportCSV(text) {
    cy.get(".d-lg-flex").find("button").contains("Export CSV").click();
    this.exportCSVModalValidation(text);
    cy.get(".modal-footer").find("button").click();
    return this;
  }
}
