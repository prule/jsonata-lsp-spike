import { CompletionItem, CompletionItemKind, Position } from 'vscode-languageserver';
import { TextDocument } from 'vscode-languageserver-textdocument';
import jsonata from 'jsonata';

interface JsonataFunction {
    label: string;
    detail: string;
    documentation: string;
}

export class CompletionProvider {
    constructor(
        private documentData: Map<string, any>,
        private jsonataFunctions: JsonataFunction[]
    ) {}

    public getCompletionItems(document: TextDocument, position: Position): CompletionItem[] {
        const text = document.getText();
        const offset = document.offsetAt(position);
        const textBeforeCursor = text.substring(0, offset);
        const data = this.documentData.get(document.uri);

        // Context 1: User typed a '.' for property access.
        // This regex finds the expression right before a trailing dot.
        const propertyAccessMatch = textBeforeCursor.match(/([\w\.$[\]]+)\.$/);
        if (propertyAccessMatch && data) {
            const parentExpression = propertyAccessMatch[1];
            return this.getPropertySuggestions(parentExpression, data);
        }

        // Context 2: User typed a '$' to start a function.
        if (textBeforeCursor.endsWith('$')) {
            return this.getFunctionSuggestions();
        }

        // Default Context: Suggest top-level keys and functions.
        return this.getRootSuggestions(data);
    }

    private getPropertySuggestions(parentExpression: string, data: any): CompletionItem[] {
        try {
            // Evaluate the expression before the '.' to find its result.
            const expression = jsonata(parentExpression);
            const result = expression.evaluate(data);

            if (typeof result === 'object' && result !== null) {
                // If the result is an array, inspect the first item. Otherwise, use the object itself.
                const targetObject = Array.isArray(result) ? result[0] : result;

                if (typeof targetObject === 'object' && targetObject !== null) {
                    return Object.keys(targetObject).map(key => ({
                        label: key,
                        kind: CompletionItemKind.Property,
                        detail: `Property of '${parentExpression}'`
                    }));
                }
            }
        } catch (e) {
            // The expression before the '.' is invalid, so we can't offer suggestions.
            console.error(`Could not evaluate parent expression "${parentExpression}": ${e}`);
            return [];
        }
        return [];
    }

    private getFunctionSuggestions(): CompletionItem[] {
        return this.jsonataFunctions.map((func, index) => ({
            label: func.label,
            kind: CompletionItemKind.Function,
            data: index // Pass index for onCompletionResolve
        }));
    }

    private getRootSuggestions(data: any): CompletionItem[] {
        const functionSuggestions = this.getFunctionSuggestions();

        if (!data) {
            return functionSuggestions;
        }

        const rootKeySuggestions = Object.keys(data).map(key => ({
            label: key,
            kind: CompletionItemKind.Variable,
            detail: 'Top-level key in JSON data'
        }));

        return [...rootKeySuggestions, ...functionSuggestions];
    }
}
