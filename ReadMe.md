
## Running

```shell
npm run compile --workspaces
cd test-client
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


## References

https://jsonatastudio.com/ast-explorer
https://jsonatastudio.com/docs


