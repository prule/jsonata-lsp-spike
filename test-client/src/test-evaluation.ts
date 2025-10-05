import { MessageConnection } from 'vscode-jsonrpc/node';
import { NotificationType } from 'vscode-languageserver-protocol';
import { Diagnostic } from 'vscode-languageserver-types';

// A test to verify that the server sends runtime evaluation errors.
export async function run(connection: MessageConnection): Promise<void> {
    console.log('--- Running Runtime Evaluation Test ---');

    const docUri = 'file:///test-evaluation.jsonata';

    // 1. Set up our listener. It will only resolve when it gets a NON-EMPTY diagnostic report.
    const diagnosticsPromise = new Promise<Diagnostic[]>((resolve) => {
        const diagnosticsNotification = new NotificationType<any>('textDocument/publishDiagnostics');
        connection.onNotification(diagnosticsNotification, (params) => {
            // Ignore empty diagnostics from the initial syntax check
            if (params.uri === docUri && params.diagnostics.length > 0) {
                console.log('   - Runtime diagnostics received.');
                resolve(params.diagnostics);
            }
        });
    });

    // 2. Open the document containing the JSONata expression.
    const didOpenNotification = new NotificationType<any>('textDocument/didOpen');
    const textDocument = {
        uri: docUri,
        languageId: 'jsonata',
        version: 1,
        text: 'Account[O]' // Syntactically valid, but will fail with the data below.
    };
    connection.sendNotification(didOpenNotification, { textDocument });
    console.log('   - Sent didOpen notification.');

    // 3. Send the custom notification with the associated JSON data.
    const setDataNotification = new NotificationType<{ uri: string, data: string }>('jsonata/setData');
    const jsonData = JSON.stringify({ "Account": { "Order": ["order1"] } });
    connection.sendNotification(setDataNotification, { uri: docUri, data: jsonData });
    console.log('   - Sent custom setData notification.');

    // 4. Wait for the diagnostics and run assertions.
    const diagnostics = await diagnosticsPromise;

    console.log("Diagnostics: ", diagnostics)
    // Assertions
    if (diagnostics.length === 1 && diagnostics[0].message.includes('Runtime Error')) {
        console.log('--- Runtime Evaluation Test: PASSED ---\n');
    } else {
        throw new Error(`Runtime Evaluation test failed. Expected 1 runtime error, but got ${diagnostics.length}.`);
    }
}
