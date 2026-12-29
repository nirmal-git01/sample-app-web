@COSPACE-284
Feature: ESLint integration for the React/Vite codebase
  As a developer
  I want linting scripts available through npm
  So that code quality issues are found and fixed consistently

  Background:
    Given a project directory containing the ESLint flat config

  @AC1 @smoke
  Scenario: npm run lint reports violations without modifying files
    Given a source file containing a "var" declaration and an unused variable
    When I run "npm run lint" against that file
    Then the exit code is 1
    And the output reports the rule "no-var"
    And the file content is unchanged

  @AC1
  Scenario: npm run lint passes on clean code
    Given a source file with no violations
    When I run "npm run lint" against that file
    Then the exit code is 0
    And the output reports no problems

  @AC2
  Scenario Outline: Unused variables are reported per the rule set
    Given a source file containing <code>
    When I run "npm run lint" against that file
    Then the output reports the rule "no-unused-vars" as <outcome>

    Examples:
      | code                                       | outcome       |
      | "const unused = 1;"                        | an error      |
      | "export const f = (a, b) => b;"            | not reported  |
      | "export const f = (a, b) => a;"            | an error      |
      | "const { x, ...rest } = {}; export { rest };" | not reported |

  @AC3
  Scenario: npm run lint:fix fixes auto-fixable issues and reports the rest
    Given a source file containing a "var" declaration and an unused variable
    When I run "npm run lint:fix" against that file
    Then the file now uses "const" instead of "var"
    And the output still reports the rule "no-unused-vars"
    And the exit code is 1

  @AC3
  Scenario: npm run lint:fix exits 0 when every issue is auto-fixable
    Given a source file containing only a "var" declaration that is exported
    When I run "npm run lint:fix" against that file
    Then the file is rewritten with "const"
    And the exit code is 0
