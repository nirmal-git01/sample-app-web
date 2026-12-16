@COSPACE-37 @docker
Feature: Docker runtime aligned with repository Node version requirements
  As a developer or CI maintainer
  I want the Docker image to use the same Node version the repo supports
  So that builds and local/CI runs are consistent

  Background:
    Given package.json declares engines.node ">=24.9.0"
    And .nvmrc contains "24.9.0"

  @static
  Scenario: Dockerfile base image matches the supported Node version
    When I read the Dockerfile base image
    Then the base image is "node:24.9.0"
    And the base image version satisfies the package.json engines range

  @static
  Scenario: node_modules is excluded from the Docker build context
    When I read .dockerignore
    Then it contains the entry "node_modules"

  @container @AC1
  Scenario: Built container runs Node 24.x
    When I build the Docker image from the repository root
    And I run "node --version" in a container from that image
    Then the output starts with "v24."
    And the output equals "v24.9.0"

  @container @AC2
  Scenario: npm ci in the container completes without Node-version problems
    When I build the Docker image from the repository root
    Then the build exits with code 0
    And the build output does not contain "EBADENGINE"
    And the build output does not contain "npm WARN"

  @container @AC3
  Scenario: Container Node/npm behave like the local supported Node version
    Given the local Node version satisfies the engines range
    When I run "node --version" and "npm ls --depth=0" in the container
    Then the container Node major version is at least the minimum in engines
    And the container's installed top-level dependencies match the local ones
