import { describe, it, expect } from 'vitest';
import jsonata from 'jsonata';

describe('JSONata AST Generation', () => {
    it('should generate a valid AST for a complex expression and match snapshot', () => {
        // The expression to be parsed
        const expressionString = 'Account.Order[$count(Product) > 1].Product.Price';

        // 1. Compile the expression, which builds the AST.
        const expression = jsonata(expressionString);

        // 2. Retrieve the AST from the compiled expression object.
        const ast = expression.ast();

        // 3. Assert that the AST was generated successfully.
        expect(ast).toBeDefined();

        // 4. Use a snapshot to verify the entire structure of the AST.
        // The first time this test runs, it will create a __snapshots__/ast.test.ts.snap file.
        // Subsequent runs will compare the new AST against this saved snapshot.
        expect(ast).toMatchSnapshot();
    });

    it('should throw a syntax error for an invalid expression', () => {
        const invalidExpressionString = 'Account.Order.(Product))';

        // Assert that calling jsonata() with invalid syntax throws an error.
        expect(() => jsonata(invalidExpressionString)).toThrowError(/Syntax error: "\)"/);
    });
});
