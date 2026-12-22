const { defineConfig } = require("eslint/config");

module.exports = defineConfig([
  {
    ignores: ["node_modules/**", "runs/**", "reports/**", "state/**"],
  },
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "commonjs",
    },
    rules: {
      "no-unused-vars": "warn",
      "no-var": "error",
      eqeqeq: "warn",
      "no-empty": "warn",
      "no-console": "warn",
    },
  },
]);
