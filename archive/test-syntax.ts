import * as path from 'path';
import { ChildProcess, spawn } from 'child_process';
import {
    StreamMessageReader,
    StreamMessageWriter,
    createMessageConnection,
    NotificationType,
    RequestType
} from 'vscode-jsonrpc/node';
import { TextDocument } from 'vscode-languageserver-textdocument';
import { Diagnostic } from 'vscode-languageserver-types';

// The main function to run the test
async function runTest() {
    console.log('--- Starting JSONata LSP Test Client ---');

    // 1. Start the language server as a child process
    const serverPath = path.join(__dirname, '../../server/out/server.js');
    const serverProcess: ChildProcess = spawn('node', [serverPath, '--stdio']);

    if (!serverProcess.stdout || !serverProcess.stdin) {
        console.error('Failed to connect to server stdio.');
        return;
    }

    console.log(`Started server process with PID: ${serverProcess.pid}`);

    // 2. Create a JSON-RPC connection to the server
    const connection = createMessageConnection(
        new StreamMessageReader(serverProcess.stdout),
        new StreamMessageWriter(serverProcess.stdin)
    );

    // 3. Listen for notifications (like diagnostics)
    const diagnosticsNotification = new NotificationType<any>('textDocument/publishDiagnostics');
    connection.onNotification(diagnosticsNotification, (params) => {
        console.log('\n--- Diagnostics Received ---');
        console.log(`File: ${params.uri}`);
        const diagnostics = params.diagnostics as Diagnostic[];
        if (diagnostics.length === 0) {
            console.log('No errors found.');
        } else {
            diagnostics.forEach(diag => {
                console.log(`  - [Line ${diag.range.start.line + 1}] ${diag.message}`);
            });
        }
        console.log('--------------------------\n');

        // 6. Once we have our answer, stop the client and server
        console.log('Test complete. Shutting down.');
        connection.dispose();
        serverProcess.kill();
    });

    // 4. Start listening for messages from the server
    connection.listen();
    console.log('Connection is listening.');

    // 5. Send the 'initialize' request
    const initializeRequest = new RequestType<any, any, any>('initialize');
    const initializeParams = {
        processId: process.pid,
        rootUri: null,
        capabilities: {}
    };
    console.log('Sending initialize request...');
    connection.sendRequest(initializeRequest, initializeParams).then(() => {
        console.log('Initialize request acknowledged.');
        // 6. Send a 'textDocument/didOpen' notification with some test code
        const didOpenNotification = new NotificationType<any>('textDocument/didOpen');
        const doc = TextDocument.create('file:///test.jsonata', 'jsonata', 1, 'Account.Order.(Product))'); // Invalid JSONata
        console.log('Sending textDocument/didOpen notification...');
        connection.sendNotification(didOpenNotification, { textDocument: doc });
    });
}

runTest().catch(error => {
    console.error('Test client failed:', error);
});
