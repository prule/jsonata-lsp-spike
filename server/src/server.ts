import {
    createConnection,
    TextDocuments,
    ProposedFeatures,
    InitializeParams,
    DidChangeConfigurationNotification,
    CompletionItem,
    CompletionItemKind,
    TextDocumentPositionParams,
    TextDocumentSyncKind,
    InitializeResult,
    Diagnostic,
    DiagnosticSeverity
} from 'vscode-languageserver/node';

import { TextDocument } from 'vscode-languageserver-textdocument';
import jsonata from 'jsonata';

const connection = createConnection(ProposedFeatures.all);
const documents: TextDocuments<TextDocument> = new TextDocuments(TextDocument);

let hasConfigurationCapability = false;
let hasWorkspaceFolderCapability = false;

connection.onInitialize((params: InitializeParams) => {
    const capabilities = params.capabilities;
    hasConfigurationCapability = !!(capabilities.workspace && !!capabilities.workspace.configuration);
    hasWorkspaceFolderCapability = !!(capabilities.workspace && !!capabilities.workspace.workspaceFolders);

    const result: InitializeResult = {
        capabilities: {
            textDocumentSync: TextDocumentSyncKind.Incremental,
            completionProvider: {
                resolveProvider: true
            }
        }
    };
    if (hasWorkspaceFolderCapability) {
        result.capabilities.workspace = {
            workspaceFolders: {
                supported: true
            }
        };
    }
    return result;
});

connection.onInitialized(() => {
    if (hasConfigurationCapability) {
        connection.client.register(DidChangeConfigurationNotification.type, undefined);
    }
    if (hasWorkspaceFolderCapability) {
        connection.workspace.onDidChangeWorkspaceFolders(_event => {
            connection.console.log('Workspace folder change event received.');
        });
    }
});

documents.onDidChangeContent(change => {
    validateTextDocument(change.document);
});

async function validateTextDocument(textDocument: TextDocument): Promise<void> {
    const text = textDocument.getText();
    const diagnostics: Diagnostic[] = [];

    try {
        jsonata(text);
    } catch (error: any) {
        const { message, position } = error;
        const startPosition = textDocument.positionAt(position || 0);
        // Try to find a reasonable end position
        const line = textDocument.getText({ start: { line: startPosition.line, character: 0 }, end: { line: startPosition.line + 1, character: 0 } }).trimEnd();
        const endPosition = { line: startPosition.line, character: Math.max(startPosition.character, line.length) };

        const diagnostic: Diagnostic = {
            severity: DiagnosticSeverity.Error,
            range: { start: startPosition, end: endPosition },
            message: message,
            source: 'jsonata'
        };
        diagnostics.push(diagnostic);
    }

    connection.sendDiagnostics({ uri: textDocument.uri, diagnostics });
}

// --- Code Completion --- //

const jsonataFunctions = [
    { label: '$sum', detail: '$sum(array)', documentation: 'Returns the sum of the numbers in an array.' },
    { label: '$average', detail: '$average(array)', documentation: 'Returns the average of the numbers in an array.' },
    { label: '$count', detail: '$count(array)', documentation: 'Returns the number of items in an array.' },
    { label: '$string', detail: '$string(arg)', documentation: 'Converts the argument to a string.' },
    { label: '$number', detail: '$number(arg)', documentation: 'Converts the argument to a number.' },
    { label: '$uppercase', detail: '$uppercase(string)', documentation: 'Converts a string to uppercase.' },
    { label: '$lowercase', detail: '$lowercase(string)', documentation: 'Converts a string to lowercase.' },
    { label: '$join', detail: '$join(array, separator)', documentation: 'Joins an array of strings into a single string.' },
    { label: '$split', detail: '$split(string, separator)', documentation: 'Splits a string into an array of strings.' },
    { label: '$map', detail: '$map(array, function)', documentation: 'Applies a function to each item in an array.' },
    { label: '$filter', detail: '$filter(array, function)', documentation: 'Filters an array based on a predicate function.' },
    { label: '$reduce', detail: '$reduce(array, function, init)', documentation: 'Reduces an array to a single value.' }
];

connection.onCompletion(
    (_textDocumentPosition: TextDocumentPositionParams): CompletionItem[] => {
        // For now, we'll return all functions every time. 
        // A more advanced implementation would check the surrounding text.
        return jsonataFunctions.map((func, index) => ({
            label: func.label,
            kind: CompletionItemKind.Function,
            data: index // Use the index as a unique identifier
        }));
    }
);

connection.onCompletionResolve(
    (item: CompletionItem): CompletionItem => {
        const funcData = jsonataFunctions[item.data];
        if (funcData) {
            item.detail = funcData.detail;
            item.documentation = funcData.documentation;
        }
        return item;
    }
);

documents.listen(connection);
connection.listen();
