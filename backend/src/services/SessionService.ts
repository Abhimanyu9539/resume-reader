import { getDb } from '../db';
import { v4 as uuidv4 } from 'uuid';

export interface Session {
    id: string;
    title: string;
    resume_hash?: string;
    jd_hash?: string;
    created_at: number;
}

export interface Message {
    id?: number;
    session_id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    created_at: number;
}

export class SessionService {
    async createSession(id: string, title: string, resumeHash?: string, jdHash?: string): Promise<Session> {
        const db = await getDb();
        const createdAt = Date.now();
        await db.run(
            'INSERT INTO sessions (id, title, resume_hash, jd_hash, created_at) VALUES (?, ?, ?, ?, ?)',
            id,
            title,
            resumeHash || null,
            jdHash || null,
            createdAt
        );
        return { id, title, resume_hash: resumeHash, jd_hash: jdHash, created_at: createdAt };
    }

    async findSessionByHashes(resumeHash: string, jdHash: string): Promise<Session | undefined> {
        const db = await getDb();
        return db.get<Session>(
            'SELECT * FROM sessions WHERE resume_hash = ? AND jd_hash = ? ORDER BY created_at DESC LIMIT 1',
            resumeHash,
            jdHash
        );
    }

    async addMessage(sessionId: string, role: 'user' | 'assistant' | 'system', content: string): Promise<Message> {
        const db = await getDb();
        const createdAt = Date.now();
        const result = await db.run(
            'INSERT INTO messages (session_id, role, content, created_at) VALUES (?, ?, ?, ?)',
            sessionId,
            role,
            content,
            createdAt
        );
        return {
            id: result.lastID,
            session_id: sessionId,
            role,
            content,
            created_at: createdAt
        };
    }

    async getSession(sessionId: string): Promise<Session | undefined> {
        const db = await getDb();
        return db.get<Session>('SELECT * FROM sessions WHERE id = ?', sessionId);
    }

    async getAllSessions(): Promise<Session[]> {
        const db = await getDb();
        return db.all<Session[]>('SELECT * FROM sessions ORDER BY created_at DESC');
    }

    async getMessages(sessionId: string): Promise<Message[]> {
        const db = await getDb();
        return db.all<Message[]>('SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC', sessionId);
    }

    async deleteSession(sessionId: string): Promise<void> {
        const db = await getDb();
        await db.run('DELETE FROM sessions WHERE id = ?', sessionId);
    }
}
