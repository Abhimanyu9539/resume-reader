import pdf from 'pdf-parse';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { Document } from '@langchain/core/documents';
import { DocumentChunk } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class FileParserService {
  private textSplitter: RecursiveCharacterTextSplitter;

  constructor() {
    this.textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 500,
      chunkOverlap: 50,
      separators: ['\n\n', '\n', '. ', ' ', ''],
    });
  }

  async extractTextFromPDF(buffer: Buffer): Promise<string> {
    try {
      const data = await pdf(buffer);
      return data.text;
    } catch (error) {
      console.error('Error extracting PDF text:', error);
      throw new Error('Failed to extract text from PDF');
    }
  }

  async chunkText(
    text: string,
    source: 'resume' | 'job_description'
  ): Promise<DocumentChunk[]> {
    try {
      const langchainDoc = new Document({
        pageContent: text,
        metadata: { source },
      });

      const splitDocs = await this.textSplitter.splitDocuments([langchainDoc]);

      const chunks: DocumentChunk[] = splitDocs.map((doc) => {
        const section = this.inferSection(doc.pageContent);

        return {
          id: uuidv4(),
          text: doc.pageContent,
          metadata: {
            source,
            section,
          },
        };
      });

      return chunks;
    } catch (error) {
      console.error('Error chunking text:', error);
      throw new Error('Failed to chunk text');
    }
  }

  private inferSection(text: string): 'skills' | 'experience' | 'education' | undefined {
    const lowerText = text.toLowerCase();

    const skillsKeywords = [
      'skills',
      'technical skills',
      'programming',
      'languages',
      'technologies',
      'tools',
      'frameworks',
    ];
    const experienceKeywords = [
      'experience',
      'work experience',
      'employment',
      'worked at',
      'position',
      'role',
      'responsibilities',
      'achievements',
    ];
    const educationKeywords = [
      'education',
      'degree',
      'university',
      'college',
      'bachelor',
      'master',
      'phd',
      'certification',
    ];

    const hasSkillsKeyword = skillsKeywords.some((keyword) =>
      lowerText.includes(keyword)
    );
    const hasExperienceKeyword = experienceKeywords.some((keyword) =>
      lowerText.includes(keyword)
    );
    const hasEducationKeyword = educationKeywords.some((keyword) =>
      lowerText.includes(keyword)
    );

    if (hasSkillsKeyword) return 'skills';
    if (hasExperienceKeyword) return 'experience';
    if (hasEducationKeyword) return 'education';

    return undefined;
  }

  async parseFile(buffer: Buffer, filename: string): Promise<string> {
    const extension = filename.toLowerCase().split('.').pop();

    if (extension === 'pdf') {
      return this.extractTextFromPDF(buffer);
    } else if (extension === 'txt') {
      return buffer.toString('utf-8');
    } else {
      throw new Error('Unsupported file format. Please upload PDF or TXT files.');
    }
  }
}
