import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FileParserService } from './FileParserService';

// Mock pdf-parse
vi.mock('pdf-parse', () => {
    return {
        default: vi.fn().mockResolvedValue({ text: 'Mock PDF Content' }),
    };
});

describe('FileParserService', () => {
    let service: FileParserService;

    beforeEach(() => {
        service = new FileParserService();
    });

    describe('chunkText', () => {
        it('should chunk text correctly', async () => {
            const text = 'This is a test text that should be chunked.';
            const chunks = await service.chunkText(text, 'resume');

            expect(chunks).toBeDefined();
            expect(chunks.length).toBeGreaterThan(0);
            expect(chunks[0].text).toBeDefined();
            expect(chunks[0].metadata.source).toBe('resume');
        });

        it('should infer "skills" section', async () => {
            const text = 'Technical Skills: JavaScript, TypeScript, Node.js';
            const chunks = await service.chunkText(text, 'resume');

            expect(chunks[0].metadata.section).toBe('skills');
        });

        it('should infer "experience" section', async () => {
            const text = 'Work Experience: Software Engineer at Google';
            const chunks = await service.chunkText(text, 'resume');

            expect(chunks[0].metadata.section).toBe('experience');
        });

        it('should infer "education" section', async () => {
            const text = 'Education: BS in Computer Science';
            const chunks = await service.chunkText(text, 'resume');

            expect(chunks[0].metadata.section).toBe('education');
        });
    });

    describe('parseFile', () => {
        it('should parse TXT files', async () => {
            const buffer = Buffer.from('Hello World');
            const text = await service.parseFile(buffer, 'test.txt');
            expect(text).toBe('Hello World');
        });

        it('should parse PDF files', async () => {
            const buffer = Buffer.from('fake pdf content');
            const text = await service.parseFile(buffer, 'test.pdf');
            expect(text).toBe('Mock PDF Content');
        });

        it('should throw error for unsupported files', async () => {
            const buffer = Buffer.from('image data');
            await expect(service.parseFile(buffer, 'image.png')).rejects.toThrow('Unsupported file format');
        });
    });
});
