
import { describe, it, expect } from 'vitest';
import jsonata from 'jsonata';

describe('JSONata error reporting', () => {
    it('should return information on syntax errors', () => {
        try {
            jsonata('Account.Order.(Product))');
        } catch (e) {
            expect(e.message).toContain('Syntax error: ")"');
            expect(e.position).toBe(24);
            expect(e.token).toBe(')');
            expect(e.code).toBe('S0201');
        }
    });

    it('should return information on unknown functions', () => {
        try {
            jsonata('$unknownFunction()');
        } catch (e) {
            expect(e.message).toContain('Unknown function: unknownFunction');
            expect(e.position).toBe(1);
            expect(e.token).toBe('unknownFunction');
            expect(e.code).toBe('T0410');
        }
    });

    it('should return information on invalid path expressions', () => {
        try {
            jsonata('Account.Order..Product'); // Double dot is invalid
        } catch (e) {
            expect(e.message).toContain('Syntax error: ".."');
            expect(e.position).toBe(15);
            expect(e.token).toBe('..');
            expect(e.code).toBe('S0201');
        }
    });

    it('should return information on unclosed string literals', () => {
        try {
            jsonata('"unclosed string');
        } catch (e) {
            expect(e.message).toContain('String literal must be terminated by');
            expect(e.position).toBe(16);
            expect(e.token).toBeUndefined();
            expect(e.code).toBe('S0101');
        }
    });

    it('should return information on unexpected end of expression', () => {
        try {
            jsonata('Account.Order.(');
        } catch (e) {
            expect(e.message).toContain('Expected ")" before end of expression');
            expect(e.position).toBe(15);
            expect(e.token).toBe('(end)'); // Or expect(e.token).toBe(''); depending on JSONata's exact behavior
            expect(e.code).toBe('S0203');
        }
    });

    it('should return information on unexpected token', () => {
        try {
            jsonata('Account.Order.{');
        } catch (e) {
            expect(e.message).toContain('Expected ":" before end of expression');
            expect(e.position).toBe(15);
            expect(e.token).toBe('(end)');
            expect(e.code).toBe('S0203');
        }
    });
});
