import { describe, it, expect, beforeEach } from 'vitest';
import { TextDocument } from 'vscode-languageserver-textdocument';
import { CompletionProvider } from '../src/CompletionProvider';

// Mock data that our provider will use
const mockFunctions = [
    { label: '$sum', detail: '$sum(array)', documentation: 'Sums numbers.' },
    { label: '$count', detail: '$count(array)', documentation: 'Counts items.' }
];

const mockJsonData = {
    Account: {
        Name: 'ACME Inc.',
        Address: {
            Street: '123 Main St',
            City: 'Anytown'
        },
        Order: [
            { OrderID: 'order101', Total: 150 },
            { OrderID: 'order102', Total: 200 }
        ]
    },
    FirstName: 'Fred'
};

describe('CompletionProvider', () => {
    let completionProvider: CompletionProvider;
    let documentData: Map<string, any>;
    const docUri = 'file:///test.jsonata';

    beforeEach(() => {
        documentData = new Map<string, any>();
        completionProvider = new CompletionProvider(documentData, mockFunctions);
    });

    // Helper to create a TextDocument and get completions
    const getCompletions = (content: string) => {
        const doc = TextDocument.create(docUri, 'jsonata', 1, content);
        const position = doc.positionAt(content.length);
        return completionProvider.getCompletionItems(doc, position);
    };

    it('should suggest root keys and functions on an empty document', () => {
        documentData.set(docUri, mockJsonData);
        const completions = getCompletions('');
        const labels = completions.map(c => c.label);

        expect(labels).toContain('Account');
        expect(labels).toContain('FirstName');
        expect(labels).toContain('$sum');
        expect(labels).toContain('$count');
    });

    it('should suggest only functions when a "$" is typed', () => {
        documentData.set(docUri, mockJsonData);
        const completions = getCompletions('$');
        const labels = completions.map(c => c.label);

        expect(labels).toEqual(['$sum', '$count']);
    });

    it('should suggest properties of a top-level object', () => {
        documentData.set(docUri, mockJsonData);
        const completions = getCompletions('Account.');
        const labels = completions.map(c => c.label);

        expect(labels).toEqual(['Name', 'Address', 'Order']);
    });

    it('should suggest properties of a nested object', () => {
        documentData.set(docUri, mockJsonData);
        const completions = getCompletions('Account.Address.');
        const labels = completions.map(c => c.label);

        expect(labels).toEqual(['Street', 'City']);
    });

    it('should suggest properties from an object inside an array', () => {
        documentData.set(docUri, mockJsonData);
        // JSONata automatically iterates, so Account.Order. suggests properties of the objects *within* the array.
        const completions = getCompletions('Account.Order.');
        const labels = completions.map(c => c.label);

        expect(labels).toEqual(['OrderID', 'Total']);
    });

    it('should return no property suggestions if the parent path is invalid', () => {
        documentData.set(docUri, mockJsonData);
        const completions = getCompletions('InvalidPath.');

        expect(completions).toHaveLength(0);
    });

    it('should return only function suggestions if no data is available for the document', () => {
        // Note: We are NOT setting data in the map for this test
        const completions = getCompletions('');
        const labels = completions.map(c => c.label);

        expect(labels).not.toContain('Account');
        expect(labels).toContain('$sum');
    });
});
