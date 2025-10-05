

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
