# JSONata Language Server

This project is a proof-of-concept Language Server for the [JSONata](https://jsonata.org/) query and transformation language. It provides rich, modern editor features to make writing JSONata expressions easier and more productive.

The server is built using the `vscode-languageserver` framework and is designed to be integrated into any editor that supports the Language Server Protocol (LSP).

## Features

This language server provides the following capabilities:

### 1. Diagnostics (Error Checking)
-   **Syntax Validation**: Get real-time feedback on JSONata syntax errors as you type.
-   **Runtime Validation**: When a sample JSON data context is provided, the server evaluates your expression and reports runtime errors (e.g., applying an operator to the wrong data type, or referencing a path that evaluates to `undefined`).

### 2. Context-Aware Code Completion
The server provides intelligent suggestions based on your cursor's position:
-   **JSONata Functions**: Type `$` to get a list of all built-in JSONata functions.
-   **Root Properties**: On an empty line, get suggestions for the top-level keys from your sample JSON data.
-   **Deep Property Access**: After typing a path and a `.` (e.g., `Account.Order.`), the server evaluates the path against your data and suggests the properties of the resulting object or array of objects.

### 3. Hover Information
-   Hover over any built-in JSONata function (e.g., `$sum`) to see a popup with its signature and documentation.

## Architecture

The project is a monorepo containing two main packages:

-   `server/`: The core language server implementation.
-   `client/`: A sample command-line client used to test and demonstrate the server's features.

### Dynamic Data Context

A key feature of this LSP is its ability to work with a dynamic data context. The server itself does not hold onto any specific JSON file. Instead, it's the client's responsibility to send the data context using a custom LSP notification:

-   **Notification**: `jsonata/setData`
-   **Payload**: `{ uri: string, data: string }`

When the server receives this notification, it parses the `data` string into a JSON object and associates it with the document `uri`. This data is then used for all context-aware features like runtime validation and property completion.

## Running

To build and run the test client:

```shell
# 1. Compile both the client and server workspaces
npm run compile --workspaces

# 2. Run the test client
cd client
npm start
```

## Sample run

- This uses an invalid code snippet `Account.Order.(Product))` to show the error: `[Line 1] Syntax error: ")"`

```shell
~/WebstormProjects/jsonata-lsp/test-client
npm start

> test-client@1.0.0 start
> npm run compile && node out/index.js


> test-client@1.0.0 compile
> tsc -p .

--- Starting JSONata LSP Test Client ---
Started server process with PID: 28753
Connection is listening.
Sending initialize request...
Initialize request acknowledged.
Sending textDocument/didOpen notification...

--- Diagnostics Received ---
File: file:///test.jsonata
- [Line 1] Syntax error: ")"
--------------------------

Test complete. Shutting down.
Server process exited with error code null
```

- Autocomplete 

```shell
~/WebstormProjects/jsonata-lsp/test-client
npm start

> test-client@1.0.0 start
> npm run compile && node out/index.js


> test-client@1.0.0 compile
> tsc -p .

--- Starting JSONata LSP Completion Test Client ---
Started server process with PID: 29099
Connection is listening.
Sending initialize request...
Initialize request acknowledged.
Sending completion request for position: { line: 0, character: 1 }

--- Completion Items Received ---
  - Label: $sum (Kind: 3)
  - Label: $average (Kind: 3)
  - Label: $count (Kind: 3)
  - Label: $string (Kind: 3)
  - Label: $number (Kind: 3)
  - Label: $uppercase (Kind: 3)
  - Label: $lowercase (Kind: 3)
  - Label: $join (Kind: 3)
  - Label: $split (Kind: 3)
  - Label: $map (Kind: 3)
  - Label: $filter (Kind: 3)
  - Label: $reduce (Kind: 3)
--------------------------------

Test complete. Shutting down.
Server process exited with error code null
```

### Key Test Suites 

AST Generation (ast.test.ts):

- Verifies that valid JSONata expressions are correctly parsed into an Abstract Syntax Tree (AST).
- Uses snapshot testing to lock in the structure of the AST, preventing accidental regressions in the parsing logic.
- Confirms that the parser throws appropriate errors for syntactically invalid expressions.

Code Completion (completion.test.ts):

Exercises the CompletionProvider class by simulating various user input scenarios.

Tests context-aware suggestions for:

*   Properties of top-level and nested objects (e.g., after `Account.` or `Account.Address.`).
*   Properties of objects within an array (e.g., after `Account.Order.`).
*   Built-in functions (e.g., after `$`).
*   Root-level keys and functions for an empty expression.

Tests in `test-client/src` demonstrate various features and the responses generated.

## References

https://jsonatastudio.com/ast-explorer
https://jsonatastudio.com/docs
