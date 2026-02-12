
import { KCC_DATASET } from '../constants';
import { KCCRecord, AssistantResponse } from '../types';

/**
 * Improved heuristic retrieval using weighted keyword matching.
 * Weights: Crop (5), Category (3), Question/Answer words (1-2).
 */
export const retrieveOfflineAnswer = (query: string, k: number = 5): KCCRecord[] => {
  const words = query.toLowerCase().split(/\W+/).filter(w => w.length > 2);
  
  const scored = KCC_DATASET.map(record => {
    let score = 0;
    const qWords = record.question.toLowerCase().split(/\W+/);
    const aWords = record.answer.toLowerCase().split(/\W+/);
    
    words.forEach(w => {
      // High weight for crop match
      if (record.crop?.toLowerCase() === w) score += 5;
      
      // Medium weight for category terms
      if (w.includes('pest') || w.includes('control') || w.includes('insect')) {
        if (record.category === 'pest_management') score += 3;
      }
      if (w.includes('fertilizer') || w.includes('urea') || w.includes('npk')) {
        if (record.category === 'fertilizer_guidance') score += 3;
      }

      // Base weights
      if (qWords.includes(w)) score += 2;
      if (aWords.includes(w)) score += 1;
    });

    return { ...record, confidence: score };
  }).sort((a, b) => (b.confidence || 0) - (a.confidence || 0));

  // Threshold: at least 3 points to be considered relevant
  return scored.slice(0, k).filter(r => (r.confidence || 0) >= 3);
};

export const formatOfflineResponse = (records: KCCRecord[]): AssistantResponse | null => {
  if (records.length === 0) return null;

  const top = records[0];
  const confidenceScore = top.confidence || 0;

  return {
    title: top.question,
    summary: top.answer.split('.')[0] + '.',
    keyPoints: [top.answer.split('.')[1] || 'Relevant advisory retrieved.'],
    instructions: records.slice(0, 3).map(r => r.answer),
    dosage: top.dosage,
    safetyNotes: top.safetyNotes,
    citation: `KCC Record IDs: ${records.map(r => r.id).join(', ')}`,
    confidence: confidenceScore > 10 ? 'High' : (confidenceScore > 5 ? 'Medium' : 'Low'),
    isLowConfidence: confidenceScore < 5
  };
};
