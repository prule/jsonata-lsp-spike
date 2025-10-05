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
    DiagnosticSeverity,
    Hover,
    MarkupKind
} from 'vscode-languageserver/node';

import { TextDocument } from 'vscode-languageserver-textdocument';
import jsonata from 'jsonata';

const connection = createConnection(ProposedFeatures.all);
const documents: TextDocuments<TextDocument> = new TextDocuments(TextDocument);

// --- Server Initialization ---

connection.onInitialize((params: InitializeParams) => {
    const result: InitializeResult = {
        capabilities: {
            textDocumentSync: TextDocumentSyncKind.Incremental,
            completionProvider: {
                resolveProvider: true
            },
            hoverProvider: true // Add hover capability
        }
    };
    return result;
});

documents.onDidChangeContent(change => {
    validateTextDocument(change.document);
});

// --- Data for Features ---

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

// --- Diagnostics (Error Squiggles) ---

async function validateTextDocument(textDocument: TextDocument): Promise<void> {
    const text = textDocument.getText();
    const diagnostics: Diagnostic[] = [];
    try {
        jsonata(text);
    } catch (error: any) {
        const { message, position } = error;
        const startPosition = textDocument.positionAt(position || 0);
        const line = textDocument.getText({ start: { line: startPosition.line, character: 0 }, end: { line: startPosition.line + 1, character: 0 } }).trimEnd();
        const endPosition = { line: startPosition.line, character: Math.max(startPosition.character, line.length) };
        diagnostics.push({ severity: DiagnosticSeverity.Error, range: { start: startPosition, end: endPosition }, message, source: 'jsonata' });
    }
    connection.sendDiagnostics({ uri: textDocument.uri, diagnostics });
}

// --- Code Completion ---

connection.onCompletion((_pos: TextDocumentPositionParams): CompletionItem[] => {
    return jsonataFunctions.map((func, index) => ({
        label: func.label,
        kind: CompletionItemKind.Function,
        data: index
    }));
});

connection.onCompletionResolve((item: CompletionItem): CompletionItem => {
    const funcData = jsonataFunctions[item.data];
    if (funcData) {
        item.detail = funcData.detail;
        item.documentation = funcData.documentation;
    }
    return item;
});

// --- Hover Information ---

connection.onHover((params: TextDocumentPositionParams): Hover | null => {
    const document = documents.get(params.textDocument.uri);
    if (!document) return null;

    const line = document.getText({ start: { line: params.position.line, character: 0 }, end: { line: params.position.line + 1, character: 0 } });
    const wordRegex = /\$[a-zA-Z]+/g;
    let match;
    while ((match = wordRegex.exec(line))) {
        const word = match[0];
        const start = match.index;
        const end = start + word.length;

        if (params.position.character >= start && params.position.character <= end) {
            const funcData = jsonataFunctions.find(func => func.label === word);
            if (funcData) {
                return {
                    contents: {
                        kind: MarkupKind.Markdown,
                        value: [
                            '```jsonata',
                            funcData.detail,
                            '```',
                            '---',
                            funcData.documentation
                        ].join('\n')
                    }
                };
            }
        }
    }
    return null;
});

documents.listen(connection);
connection.listen();
