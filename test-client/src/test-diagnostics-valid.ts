import { MessageConnection } from 'vscode-jsonrpc/node';
import { NotificationType } from 'vscode-languageserver-protocol';
import { Diagnostic } from 'vscode-languageserver-types';

// A test to verify that the server sends NO diagnostics for valid JSONata.
export async function run(connection: MessageConnection): Promise<void> {
    console.log('--- Running Valid Diagnostics Test ---');

    const diagnosticsPromise = new Promise<Diagnostic[]>((resolve) => {
        const diagnosticsNotification = new NotificationType<any>('textDocument/publishDiagnostics');
        connection.onNotification(diagnosticsNotification, (params) => {
            console.log('   - Diagnostics received.');
            resolve(params.diagnostics);
        });
    });

    // Send a 'textDocument/didOpen' notification with VALID code
    const didOpenNotification = new NotificationType<any>('textDocument/didOpen');
    const textDocument = {
        uri: 'file:///test-diagnostics-valid.jsonata',
        languageId: 'jsonata',
        version: 1,
        text: '$sum(Account.Order.Product)' // This is valid JSONata
    };
    connection.sendNotification(didOpenNotification, { textDocument });
    console.log('   - Sent didOpen notification with valid code.');

    const diagnostics = await diagnosticsPromise;

    // Assertions
    if (diagnostics.length === 0) {
        console.log('--- Valid Diagnostics Test: PASSED ---\n');
    } else {
        throw new Error(`Valid Diagnostics test failed. Expected 0 diagnostics, but got ${diagnostics.length}.`);
    }
}
