import { MessageConnection } from 'vscode-jsonrpc/node';
import { RequestType } from 'vscode-languageserver-protocol';
import { CompletionItem } from 'vscode-languageserver-types';

// A test to verify that the server returns a list of completion items.
export async function run(connection: MessageConnection): Promise<void> {
    console.log('--- Running Completion Test ---');

    const completionRequest = new RequestType<any, any, any>('textDocument/completion');
    const completionParams = {
        textDocument: { uri: 'file:///test-completion.jsonata' },
        position: { line: 0, character: 1 } // Cursor after '$'
    };

    console.log('   - Sending completion request.');
    const completionItems = await connection.sendRequest(completionRequest, completionParams) as CompletionItem[];

    console.log("Completion Items: ", completionItems)

    // Assertions
    if (completionItems && completionItems.length > 5) {
        console.log(`   - Received ${completionItems.length} completion items.`);
        console.log('--- Completion Test: PASSED ---\n');
    } else {
        throw new Error(`Completion test failed. Expected multiple completion items, but got ${completionItems?.length || 0}.`);
    }
}
