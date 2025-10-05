import * as path from 'path';
import { ChildProcess, spawn } from 'child_process';
import {
    StreamMessageReader,
    StreamMessageWriter,
    createMessageConnection,
    RequestType
} from 'vscode-jsonrpc/node';
import { CompletionItem } from 'vscode-languageserver-types';

// The main function to run the test
async function runTest() {
    console.log('--- Starting JSONata LSP Completion Test Client ---');

    // 1. Start the language server as a child process
    const serverPath = path.join(__dirname, '../../server/out/server.js');
    const serverProcess: ChildProcess = spawn('node', [serverPath, '--stdio']);

    if (!serverProcess.stdout || !serverProcess.stdin || !serverProcess.stderr) {
        console.error('Failed to connect to server stdio/stderr.');
        return;
    }

    console.log(`Started server process with PID: ${serverProcess.pid}`);

    // Listen for any errors from the server process
    serverProcess.stderr.on('data', (data) => {
        console.error(`[SERVER STDERR] ${data.toString()}`);
    });

    serverProcess.on('exit', (code) => {
        if (code !== 0) {
            console.error(`Server process exited with error code ${code}`);
        }
    });

    // 2. Create a JSON-RPC connection to the server
    const connection = createMessageConnection(
        new StreamMessageReader(serverProcess.stdout),
        new StreamMessageWriter(serverProcess.stdin)
    );

    // 3. Start listening for messages from the server
    connection.listen();
    console.log('Connection is listening.');

    // 4. Send the 'initialize' request, declaring completion capabilities
    const initializeRequest = new RequestType<any, any, any>('initialize');
    const initializeParams = {
        processId: process.pid,
        rootUri: null,
        capabilities: {
            textDocument: {
                completion: {
                    completionItem: {
                        snippetSupport: true
                    }
                }
            }
        }
    };
    console.log('Sending initialize request...');
    await connection.sendRequest(initializeRequest, initializeParams);
    console.log('Initialize request acknowledged.');

    // 5. Define and send the completion request
    const completionRequest = new RequestType<any, any, any>('textDocument/completion');
    const completionParams = {
        textDocument: { uri: 'file:///test-completion.jsonata' },
        position: { line: 0, character: 1 } // Cursor position right after the '$'
    };

    // Note: We don't even need to send the document content for this simple test,
    // because our server's onCompletion handler currently returns all functions regardless of context.
    console.log('Sending completion request for position:', completionParams.position);
    const completionItems = await connection.sendRequest(completionRequest, completionParams) as CompletionItem[];

    // 6. Print the results
    console.log('\n--- Completion Items Received ---');
    if (!completionItems || completionItems.length === 0) {
        console.log('No completion items returned.');
    } else {
        completionItems.forEach(item => {
            console.log(`  - Label: ${item.label} (Kind: ${item.kind})`);
        });
    }
    console.log('--------------------------------\n');

    // 7. Shut down
    console.log('Test complete. Shutting down.');
    connection.dispose();
    serverProcess.kill();
}

runTest().catch(error => {
    console.error('Test client failed:', error);
});
