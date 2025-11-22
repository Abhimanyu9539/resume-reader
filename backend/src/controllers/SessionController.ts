import { Request, Response } from 'express';
import { SessionService } from '../services/SessionService';

export class SessionController {
    constructor(private sessionService: SessionService) { }

    async listSessions(req: Request, res: Response): Promise<void> {
        try {
            const sessions = await this.sessionService.getAllSessions();
            res.json(sessions);
        } catch (error) {
            console.error('Error listing sessions:', error);
            res.status(500).json({ error: 'Failed to list sessions' });
        }
    }

    async getSession(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const session = await this.sessionService.getSession(id);

            if (!session) {
                res.status(404).json({ error: 'Session not found' });
                return;
            }

            const messages = await this.sessionService.getMessages(id);
            res.json({ ...session, messages });
        } catch (error) {
            console.error('Error getting session:', error);
            res.status(500).json({ error: 'Failed to get session' });
        }
    }

    async deleteSession(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            await this.sessionService.deleteSession(id);
            res.json({ message: 'Session deleted successfully' });
        } catch (error) {
            console.error('Error deleting session:', error);
            res.status(500).json({ error: 'Failed to delete session' });
        }
    }
}
