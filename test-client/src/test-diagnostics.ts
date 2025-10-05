import { MessageConnection } from 'vscode-jsonrpc/node';
import { NotificationType } from 'vscode-languageserver-protocol';
import { Diagnostic } from 'vscode-languageserver-types';

// A test to verify that the server sends diagnostics for invalid JSONata.
export async function run(connection: MessageConnection): Promise<void> {
    console.log('--- Running Diagnostics Test ---');

    const diagnosticsPromise = new Promise<Diagnostic[]>((resolve) => {
        const diagnosticsNotification = new NotificationType<any>('textDocument/publishDiagnostics');
        connection.onNotification(diagnosticsNotification, (params) => {
            console.log('   - Diagnostics received.');
            resolve(params.diagnostics);
        });
    });

    // Send a 'textDocument/didOpen' notification with invalid code
    const didOpenNotification = new NotificationType<any>('textDocument/didOpen');
    const textDocument = {
        uri: 'file:///test-diagnostics.jsonata',
        languageId: 'jsonata',
        version: 1,
        text: 'Account.Order.(Product))' // Invalid JSONata
    };
    connection.sendNotification(didOpenNotification, { textDocument });
    console.log('   - Sent didOpen notification with invalid code.');

    const diagnostics = await diagnosticsPromise;

    console.log("Diagnostics: ", diagnostics)
    // Assertions
    if (diagnostics.length === 1 && diagnostics[0].message.includes('Syntax error')) {
        console.log('--- Diagnostics Test: PASSED ---\n');
    } else {
        throw new Error(`Diagnostics test failed. Expected 1 diagnostic, but got ${diagnostics.length}.`);
    }
}
