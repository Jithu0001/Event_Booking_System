
module.exports = {
  testEnvironment: "node",

  testMatch: ["**/tests/**/*.test.js"],

  setupFiles: ["<rootDir>/tests/setup.js"],

  clearMocks: true,

  collectCoverageFrom: [
    "src/**/*.js",
    "!src/server.js",
    "!src/config/**"
  ]
};
