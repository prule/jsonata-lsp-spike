import * as path from 'path';
import * as fs from 'fs';
import { ChildProcess, spawn } from 'child_process';
import {
    StreamMessageReader,
    StreamMessageWriter,
    createMessageConnection,
    MessageConnection,
    RequestType
} from 'vscode-jsonrpc/node';

// The main function that runs all tests.
async function main() {
    console.log('====== Starting JSONata LSP Test Suite ======\n');

    // 1. Find all test files in the current directory
    const testFiles = fs.readdirSync(__dirname).filter(file => 
        file.startsWith('test-') && file.endsWith('.js')
    );

    if (testFiles.length === 0) {
        console.warn('No test files found. (Looked for files starting with `test-` in out/)');
        return;
    }

    console.log(`Found ${testFiles.length} test files to run:`, testFiles);

    // 2. Start and initialize the language server
    const connection = await startAndInitializeServer();

    // 3. Run each test file sequentially
    let passed = 0;
    for (const file of testFiles) {
        try {
            const testModule = await import(path.join(__dirname, file));
            await testModule.run(connection);
            passed++;
        } catch (error: any) {
            console.error(`!!!!!! Test file '${file}' FAILED:`, error.message);
            // Stop on first failure
            break; 
        }
    }

    // 4. Shut down the server
    console.log('\n====== Test Suite Finished ======');
    console.log(`${passed} out of ${testFiles.length} tests passed.`);
    console.log('=================================\n');
    shutdownServer(connection);
}

// Helper function to start the server and handle the initialize handshake
async function startAndInitializeServer(): Promise<MessageConnection> {
    const serverPath = path.join(__dirname, '../../server/out/server.js');
    const serverProcess = spawn('node', [serverPath, '--stdio']);
    serverProcess.stderr.on('data', (data) => console.error(`[SERVER STDERR] ${data.toString()}`))

    const connection = createMessageConnection(
        new StreamMessageReader(serverProcess.stdout),
        new StreamMessageWriter(serverProcess.stdin)
    );
    connection.onClose(() => serverProcess.kill());
    connection.listen();

    const initializeRequest = new RequestType<any, any, any>('initialize');
    await connection.sendRequest(initializeRequest, {
        processId: process.pid,
        rootUri: null,
        capabilities: { textDocument: { completion: { completionItem: { snippetSupport: true } } } }
    });

    return connection;
}

function shutdownServer(connection: MessageConnection) {
    connection.dispose();
}

main().catch(error => {
    console.error('Test runner failed:', error);
});
