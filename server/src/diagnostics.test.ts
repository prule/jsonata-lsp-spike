
import { describe, it, expect } from 'vitest';
import jsonata from 'jsonata';
import {fail} from "node:assert";

describe('JSONata error reporting', () => {
    it('should return information on syntax errors', () => {
        try {
            const exp = jsonata(
                'Account.Order.(Product))'
                  // 123456789012345678901234
            );
            const result = exp.evaluate({});
            console.log("result", result)
            fail('Expected an error to be thrown');

        } catch (e) {
            console.log(JSON.stringify(e, null, 2))
            expect(e.message).toContain('Syntax error: ")"');
            expect(e.position).toBe(24);
            expect(e.token).toBe(')');
            expect(e.code).toBe('S0201');
        }
    });

    it('should return information on unknown functions', () => {
        try {
            const exp = jsonata(
                '$unknownFunction()'
                  // 12345678901234567890
            );
            const result = exp.evaluate({});
            console.log("result", result)
            fail('Expected an error to be thrown');

        } catch (e) {
            console.log(JSON.stringify(e, null, 2))
            expect(e.message).toContain('Attempted to invoke a non-function');
            expect(e.position).toBe(17);
            expect(e.token).toBe('unknownFunction');
            expect(e.code).toBe('T1006');
        }
    });

    it('should return information on invalid path expressions', () => {
        try {
            const exp = jsonata(
                'Account.Order..Product'
                  // 12345678901234567890
            ); // Double dot is invalid
            const result = exp.evaluate({});
            console.log("result", result)
            fail('Expected an error to be thrown');

        } catch (e) {
            console.log(JSON.stringify(e, null, 2))
            expect(e.message).toContain('Syntax error: ".."');
            expect(e.position).toBe(15);
            expect(e.token).toBe('..');
            expect(e.code).toBe('S0201');
        }
    });

    it('should return information on unclosed string literals', () => {
        try {
            const exp = jsonata(
                '"unclosed string'
                   // 12345678901234567890
            );
            const result = exp.evaluate({});
            console.log("result", result)
            fail('Expected an error to be thrown');

        } catch (e) {
            console.log(JSON.stringify(e, null, 2))
            expect(e.message).toContain('String literal must be terminated by');
            expect(e.position).toBe(16);
            expect(e.token).toBeUndefined();
            expect(e.code).toBe('S0101');
        }
    });

    it('should return information on unexpected end of expression', () => {
        try {
            const exp = jsonata(
                'Account.Order.('
                  // 12345678901234567890
            );
            const result = exp.evaluate({});
            console.log("result", result)
            fail('Expected an error to be thrown');

        } catch (e) {
            console.log(JSON.stringify(e, null, 2))
            expect(e.message).toContain('Expected ")" before end of expression');
            expect(e.position).toBe(15);
            expect(e.token).toBe('(end)'); // Or expect(e.token).toBe(''); depending on JSONata's exact behavior
            expect(e.code).toBe('S0203');
            expect(e.value).toBe(')');
        }
    });

    it('should return information on unexpected token', () => {
        try {
            const exp = jsonata(
                'Account.Order.{'
                  // 12345678901234567890
            );
            const result = exp.evaluate({});
            console.log("result", result)
            fail('Expected an error to be thrown');

        } catch (e) {
            console.log(JSON.stringify(e, null, 2))
            expect(e.message).toContain('Expected ":" before end of expression');
            expect(e.position).toBe(15);
            expect(e.token).toBe('(end)');
            expect(e.code).toBe('S0203');
            expect(e.value).toBe(':');
        }
    });

    it('should return information on wrong function parameters', () => {
        try {
            // in this case we actually have to run the expression to get the error.
            // its not reported when building the expression
            const exp = jsonata(
                '$substring("hello", 1, "a")');
                  // 12345678901234567890
            const result = exp.evaluate({});
            console.log("result", result)
            fail('Expected an error to be thrown');
        } catch (e) {
            console.log(JSON.stringify(e, null, 2))
            expect(e.message).toContain('Argument 3 of function "substring" does not match function signature');
            expect(e.token).toBe('substring');
            expect(e.code).toBe('T0410');
            expect(e.value).toBe('a');
            expect(e.index).toBe(3);
            expect(e.position).toBe(11);
        }
    });
});
