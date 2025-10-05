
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
});
