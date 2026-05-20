# Milana K6 Standalone Project Documentation


## Use of AI Agents

To accelerate delivery and ensure best practices, we leveraged advanced AI Agents throughout the project lifecycle. These agents assisted in:
- Rapid prototyping and code generation for automation scripts and utilities.
- Automated troubleshooting and debugging of complex workflows.
- Generating documentation and technical summaries efficiently.
- Ensuring code quality and consistency with industry standards.

This AI-driven approach enabled us to achieve project milestones in a significantly shorter timeframe compared to traditional methods.

## Project Overview

The Milana K6 Standalone project is a custom-built automation and performance testing framework designed to validate and stress-test the Milana Case Management APIs. The project was started from scratch to provide a robust, scalable, and maintainable solution for bulk docket creation, event management, and end-to-end API workflow validation.

## Key Objectives
- Automate the creation and management of dockets and events in the Milana Case Management system.
- Support bulk operations with dynamic data and sequential API logic.
- Enable performance testing and validation of API response times and reliability.
- Provide a reusable and extensible framework for future automation needs.

## Technology Stack
- **JavaScript (ES6+)**: Main scripting language for test logic and API orchestration.
- **k6**: Open-source load testing tool for running and scripting performance tests.
- **Node.js**: Used for utility scripts and environment management.
- **JSON**: Data interchange format for API payloads and configuration.

## Project Structure
```
MilanaK6Standalone/
  api-setup.js
  auth.json
  emailReporter.js
  global-setup.js
  globalTeardown.js
  login-error.png
  login-page-state.png
  package.json
  playwright.config.js
  K6-Performance/
    auth.js
    autodocket.js
    CaseManagementEndpoints_Docket.js
    CaseManagementEndpoints_SimpleDocket.js
    CaseManagementEndpoints.js
    ClientMatterEndpoints.js
    combined-run.js
    milana-dataexport.js
    utils/
      ...
  logs/
    ...
  playwright-report/
    ...
  results/
    ...
  scripts/
  test-results/
  utils/
    ...
```

## Working Framework

### 1. Authentication & Setup
- Uses `auth.js` and `auth.json` for secure token management.
- `global-setup.js` and `globalTeardown.js` handle environment preparation and cleanup.

### 2. Test Orchestration
- Main test scripts are in `K6-Performance/`.
- Each script (e.g., `CaseManagementEndpoints_Docket_BulkEvents1.js`) defines a scenario for bulk docket creation and event management.
- Scripts use modular utility functions for date calculation, UUID generation, and payload formatting.

### 3. API Workflow
- Sequential API calls: Docket creation, event creation, event reminders, etc.
- Dynamic payload construction using calculation logic and real-time data extraction.
- Response validation and error handling at each step.

### 4. Performance & Reporting
- k6 thresholds and checks for response time and success rates.
- Console and file-based logging for traceability.
- Optional integration with reporting tools (e.g., emailReporter.js).

### 5. Extensibility
- Utility modules in `utils/` for reusable logic.
- Easy to add new API scenarios or extend existing ones.
- Configurable via environment variables and JSON files.

## Key Features
- **Bulk Operations**: Handles large event lists and complex workflows.
- **Dynamic Date Handling**: Calculates event dates based on business rules.
- **Sequential Logic**: Ensures correct order of dependent API calls.
- **Robust Error Handling**: Logs and validates all API responses.
- **Performance Metrics**: Tracks and enforces SLAs for API endpoints.

## Getting Started
1. Install dependencies: `npm install` (for Node.js utilities).
2. Configure authentication in `auth.json`.
3. Run k6 scripts from the command line, e.g.:  
   `k6 run .\K6-Performance\CaseManagementEndpoints_Docket_BulkEvents1.js`
4. Review logs and reports for results and analysis.

## Conclusion
This project demonstrates a complete, from-scratch automation and performance testing solution for Milana Case Management APIs. It is designed for maintainability, scalability, and ease of use for both QA and development teams.

---
*Prepared for management review. For technical details, refer to the codebase and inline documentation.*
