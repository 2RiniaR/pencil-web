import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";
import prettier from "eslint-plugin-prettier/recommended";

const config = [
  ...next,
  ...typescript,
  prettier,
  {
    rules: {
      "import/order": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }]
    }
  }
];

export default config;
