const spfxProfile = require("@microsoft/eslint-config-spfx/lib/flat-profiles/react");
const prettier = require("eslint-config-prettier");

module.exports = [
  ...spfxProfile,
  prettier,
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: __dirname,
        project: "./tsconfig.json",
      },
    },
  },
];
