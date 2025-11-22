import { ChatOpenAI, OpenAIEmbeddings } from '@langchain/openai';
import { HumanMessage, SystemMessage, AIMessage } from '@langchain/core/messages';
import { AnalysisResult, ChatMessage } from '../types';

export class OpenAIService {
  private chatModel: ChatOpenAI;
  private embeddings: OpenAIEmbeddings;

  constructor(apiKey: string) {
    this.chatModel = new ChatOpenAI({
      modelName: 'gpt-5-nano',
      temperature: 0.3,
      openAIApiKey: apiKey,
    });

    this.embeddings = new OpenAIEmbeddings({
      modelName: 'text-embedding-3-small',
      openAIApiKey: apiKey,
    });
  }

  async getEmbedding(text: string): Promise<number[]> {
    try {
      const embedding = await this.embeddings.embedQuery(text);
      return embedding;
    } catch (error) {
      console.error('Error generating embedding:', error);
      throw new Error('Failed to generate embedding');
    }
  }

  async analyzeResumeMatch(
    resumeText: string,
    jobDescriptionText: string
  ): Promise<AnalysisResult> {
    try {
      const systemPrompt = `You are an expert HR analyst specialized in resume screening. Always respond with valid JSON only.`;

      const userPrompt = `You are an expert HR analyst. Analyze the resume against the job description and provide a detailed match assessment.

Job Description:
${jobDescriptionText}

Resume:
${resumeText}

Analyze the match and respond with a JSON object in this exact format:
{
  "candidateName": "extracted name from resume",
  "matchScore": <number between 0-100>,
  "summary": "2-3 sentence summary of the overall match",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "gaps": ["gap 1", "gap 2", "gap 3"]
}

Focus on:
- Technical skills alignment
- Experience level match
- Education requirements
- Soft skills and cultural fit indicators

Provide ONLY the JSON object, no additional text.`;

      const messages = [
        new SystemMessage(systemPrompt),
        new HumanMessage(userPrompt),
      ];

      const response = await this.chatModel.invoke(messages);
      const content = response.content as string;

      if (!content) {
        throw new Error('No response from OpenAI');
      }

      // Clean the response to extract JSON
      let jsonContent = content.trim();

      // Remove markdown code blocks if present
      if (jsonContent.startsWith('```json')) {
        jsonContent = jsonContent.replace(/```json\s*\n?/g, '').replace(/\n?```\s*$/g, '');
      } else if (jsonContent.startsWith('```')) {
        jsonContent = jsonContent.replace(/```\s*\n?/g, '').replace(/\n?```\s*$/g, '');
      }

      // Find JSON object in the content
      const jsonMatch = jsonContent.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error('No JSON object found in response:', content);
        throw new Error('Invalid response format from OpenAI');
      }

      const result = JSON.parse(jsonMatch[0]) as AnalysisResult;

      return {
        candidateName: result.candidateName || 'Unknown Candidate',
        matchScore: Math.min(100, Math.max(0, result.matchScore)),
        summary: result.summary || 'No summary available',
        strengths: result.strengths || [],
        gaps: result.gaps || [],
      };
    } catch (error) {
      console.error('Error analyzing resume:', error);
      throw new Error('Failed to analyze resume match');
    }
  }

  async getChatCompletion(
    userMessage: string,
    context: string[],
    history: ChatMessage[] = []
  ): Promise<string> {
    try {
      const contextText = context.join('\n\n---\n\n');

      const systemPrompt = `You are a helpful AI assistant specialized in resume analysis and job matching.

IMPORTANT: Answer questions based ONLY on the following context from the resume and job description. If the answer cannot be found in the context, politely say that you don't have that information in the provided documents.

Context:
${contextText}

Guidelines:
- Be concise and professional
- Reference specific details from the resume when relevant
- If asked about information not in the context, clearly state you don't have that information
- Provide actionable insights when appropriate`;

      const messages = [
        new SystemMessage(systemPrompt),
        ...history.map(msg =>
          msg.role === 'user'
            ? new HumanMessage(msg.content)
            : new AIMessage(msg.content)
        ),
        new HumanMessage(userMessage),
      ];

      const chatModelForConversation = new ChatOpenAI({
        modelName: 'gpt-4o',
        temperature: 0.7,
        maxTokens: 500,
        openAIApiKey: process.env.OPENAI_API_KEY,
      });

      const response = await chatModelForConversation.invoke(messages);
      return (response.content as string) || 'I apologize, but I could not generate a response.';
    } catch (error) {
      console.error('Error getting chat completion:', error);
      throw new Error('Failed to get chat response');
    }
  }

  getEmbeddingsModel(): OpenAIEmbeddings {
    return this.embeddings;
  }
}
