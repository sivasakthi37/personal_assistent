import { createMessage } from '../utils/groq.js';
import { generateEmbedding, splitIntoChunks } from '../utils/embeddings.js';
import { saveChunk, findSimilarChunks } from '../db/vectorStore.js';
import pdfParse from 'pdf-parse';

export async function uploadDocument(pdfBuffer, userId, filename) {
  try {
    const { text } = await pdfParse(pdfBuffer);
    const chunks = splitIntoChunks(text, 500, 50);
    
    console.log(`Processing ${chunks.length} chunks for ${filename}...`);
    
    for (const chunk of chunks) {
      const embedding = await generateEmbedding(chunk);
      saveChunk(userId, filename, chunk, embedding);
    }
    
    return `✅ Successfully processed ${filename} (${chunks.length} chunks)`;
  } catch (error) {
    console.error('Error uploading document:', error);
    throw error;
  }
}

export async function handle(question, userId) {
  try {
    const queryEmbedding = await generateEmbedding(question);
    const similarChunks = findSimilarChunks(userId, queryEmbedding, 3);
    
    if (similarChunks.length === 0) {
      return 'No documents found. Please upload a PDF first.';
    }
    
    const context = similarChunks
      .map(c => c.chunk_text)
      .join('\n\n---\n\n');
    
    const response = await createMessage(
      [{ role: 'user', content: question }],
      {
        system: `You are a document Q&A assistant. Answer questions ONLY using the following document context. If the answer is not in the context, say so clearly.

Context:
${context}`,
        max_tokens: 1500
      }
    );
    
    return response.content[0].text;
  } catch (error) {
    console.error('Error in RAG agent:', error);
    return `Error processing question: ${error.message}`;
  }
}
