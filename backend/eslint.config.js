const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  {
    files: ["**/*.js"],
    ignores: ["node_modules/**", "dist/**"],
    ...js.configs.recommended
  },
  {
    files: ["**/*.js"],
    languageOptions: {
      globals: globals.node
    }
  }
];
