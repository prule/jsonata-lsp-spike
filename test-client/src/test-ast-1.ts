import jsonata from 'jsonata';

// Your JSONata expression
const expressionString = 'Account.Order[$count(Product) > 1].Product.Price';

try {
    // 1. Compile the expression. This internally parses it and builds the AST.
    const expression = jsonata(expressionString);

    // 2. Retrieve the AST from the compiled expression object.
    const ast = expression.ast();

    // 3. Now you have the AST! You can inspect it.
    console.log('Successfully generated JSONata AST:');
    console.log(JSON.stringify(ast, null, 2));

} catch (error) {
    // The parser will throw an error for invalid syntax.
    console.error(`Failed to parse expression: ${error.message}`);
}
