// const { defineConfig } = require("cypress");
import { defineConfig } from "cypress";

export default defineConfig({
  defaultCommandTimeout: 2000,
  viewportWidth: 1366,
  viewportHeight: 768,
  retries: 1,
  e2e: {
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
    baseUrl: "https://app.dev.helpicams.com",
  },
});
