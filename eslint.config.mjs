import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

const eslintConfig = [
  { ignores: [".next/**", "dist/**", "image-originals/**", "public/**", "next-env.d.ts"] },
  ...nextVitals,
  ...nextTypescript,
  // the plugin itself is already registered by the Next.js config
  { rules: jsxA11y.flatConfigs.recommended.rules },
  {
    rules: {
      // TypeScript specific rules
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          "argsIgnorePattern": "^_",
          "varsIgnorePattern": "^_"
        }
      ],
      "@typescript-eslint/no-non-null-assertion": "warn",
      
      // Prevent undefined comparison issues (S7741)
      "eqeqeq": ["warn", "always"],
      
      // Accessibility rules (S6819, S6847, S1082)
      "jsx-a11y/click-events-have-key-events": "warn",
      "jsx-a11y/no-static-element-interactions": "warn",
      "jsx-a11y/interactive-supports-focus": "warn",
      "jsx-a11y/role-has-required-aria-props": "warn",
      "jsx-a11y/no-noninteractive-element-interactions": "warn",
      
      // Side-scrolling strips must be reachable with the keyboard
      "jsx-a11y/no-noninteractive-tabindex": ["error", { tags: ["ul", "ol"], roles: ["tabpanel", "region", "group", "list"], allowExpressionValues: true }],

      // Code quality
      "no-console": ["warn", { "allow": ["warn", "error"] }],
      "prefer-const": "warn",
      "no-var": "warn",
      
      // React specific
      "react/jsx-no-target-blank": "warn",
      "react/no-array-index-key": "warn",
      "react-hooks/rules-of-hooks": "error", // Keep this as error as it breaks React
      "react-hooks/exhaustive-deps": "warn",
      // Used on purpose to read the device or saved choice after the page has loaded
      "react-hooks/set-state-in-effect": "warn",
      
      // Prevent nested functions (S2004)
      "max-nested-callbacks": ["warn", 3],
      
      // General best practices
      "no-duplicate-imports": "warn",
      "no-unreachable": "warn",
      "no-unused-expressions": "warn"
    }
  }
];

export default eslintConfig;
