import pool from './database.js';

export async function saveChunk(userId, filename, chunkText, embedding) {
  const query = `
    INSERT INTO doc_chunks (user_id, filename, chunk_text, embedding)
    VALUES ($1, $2, $3, $4)
    RETURNING id
  `;
  
  const result = await pool.query(query, [userId, filename, chunkText, JSON.stringify(embedding)]);
  return result.rows[0];
}

export async function getChunks(userId, filename = null) {
  let query = 'SELECT * FROM doc_chunks WHERE user_id = $1';
  const params = [userId];
  
  if (filename) {
    query += ' AND filename = $2';
    params.push(filename);
  }
  
  const result = await pool.query(query, params);
  return result.rows;
}

export function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function findSimilarChunks(userId, queryEmbedding, topK = 3) {
  const chunks = await getChunks(userId);
  
  const ranked = chunks
    .map(chunk => ({
      ...chunk,
      score: cosineSimilarity(queryEmbedding, typeof chunk.embedding === 'string' ? JSON.parse(chunk.embedding) : chunk.embedding)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
  
  return ranked;
}
