import { SessionService } from './services/SessionService';
import { v4 as uuidv4 } from 'uuid';

async function test() {
    try {
        const sessionService = new SessionService();
        const sessionId = uuidv4();

        console.log('Creating session:', sessionId);
        await sessionService.createSession(sessionId, 'Test Session');

        console.log('Adding user message...');
        await sessionService.addMessage(sessionId, 'user', 'Hello');

        console.log('Adding assistant message...');
        await sessionService.addMessage(sessionId, 'assistant', 'Hi there!');

        console.log('Retrieving session...');
        const session = await sessionService.getSession(sessionId);
        console.log('Session:', session);

        console.log('Retrieving messages...');
        const messages = await sessionService.getMessages(sessionId);
        console.log('Messages:', messages);

        console.log('Test passed!');
    } catch (error) {
        console.error('Test failed:', error);
    }
}

test();
