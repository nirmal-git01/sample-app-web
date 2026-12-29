import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";

export default [
  {
    ignores: [
      "build/**",
      "node_modules/**",
      "storybook-static/**",
      "test/**",
      "scripts/**",
    ],
  },
  js.configs.recommended,
  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    plugins: { react, "react-hooks": reactHooks },
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: "detect" } },
    rules: {
      ...react.configs.recommended.rules,
      ...react.configs["jsx-runtime"].rules,
      // Source files still import React explicitly; count that as a usage.
      "react/jsx-uses-react": "error",
      "react/prop-types": "warn",
      "no-var": "error",
      "prefer-const": "error",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "no-unused-vars": [
        "error",
        { args: "after-used", ignoreRestSiblings: true },
      ],
    },
  },
  {
    files: [
      "**/*.{test,tests}.{js,jsx}",
      "src/setupTests.js",
      "src/jest.setupTextEncoder.js",
      "src/utils/__mocks__/**",
    ],
    languageOptions: { globals: { ...globals.jest } },
  },
  {
    files: ["babel.config.js", "jest.config.js"],
    languageOptions: { sourceType: "commonjs" },
  },
];
