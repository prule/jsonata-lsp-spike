import { MessageConnection } from 'vscode-jsonrpc/node';
import { RequestType, NotificationType } from 'vscode-languageserver-protocol';
import { Hover } from 'vscode-languageserver-types';

// A test to verify that the server returns hover information for functions.
export async function run(connection: MessageConnection): Promise<void> {
    console.log('--- Running Hover Test ---');

    const docUri = 'file:///test-hover.jsonata';
    const textDocument = {
        uri: docUri,
        languageId: 'jsonata',
        version: 1,
        text: 'Account.Order.Product.$sum(Price)' // Document with a function
    };

    // First, open the document on the server
    const didOpenNotification = new NotificationType<any>('textDocument/didOpen');
    connection.sendNotification(didOpenNotification, { textDocument });
    console.log(`   - Sent didOpen notification for: ${docUri}`);

    // Now, send the hover request
    const hoverRequest = new RequestType<any, any, any>('textDocument/hover');
    const hoverParams = {
        textDocument: { uri: docUri },
        position: { line: 0, character: 25 } // Cursor position over '$sum'
    };

    console.log('   - Sending hover request.');
    const hoverResult = await connection.sendRequest(hoverRequest, hoverParams) as Hover;

    console.log('Hover result:', hoverResult);
    // Assertions
    if (hoverResult && hoverResult.contents && typeof hoverResult.contents === 'object' && 'value' in hoverResult.contents) {
        const hoverContent = hoverResult.contents.value as string;
        if (hoverContent.includes('$sum(array)') && hoverContent.includes('Returns the sum')) {
            console.log('   - Received correct hover content.');
            console.log('--- Hover Test: PASSED ---\n');
        } else {
            throw new Error(`Hover test failed. Hover content was incorrect: ${hoverContent}`);
        }
    } else {
        throw new Error(`Hover test failed. Did not receive valid hover content.`);
    }
}
