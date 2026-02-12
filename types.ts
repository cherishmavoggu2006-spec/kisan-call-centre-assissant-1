
export interface KCCRecord {
  id: string;
  question: string;
  answer: string;
  crop?: string;
  sector?: string;
  queryType?: string;
  category?: 'pest_management' | 'fertilizer_guidance' | 'irrigation' | 'disease_control' | 'government_schemes';
  confidence?: number;
  dosage?: string;
  safetyNotes?: string;
}

export enum AppLanguage {
  ENGLISH = 'en',
  HINDI = 'hi',
  TELUGU = 'te'
}

export type FarmSize = 'Small' | 'Medium' | 'Large';

export interface LocationData {
  latitude: number;
  longitude: number;
  district: string;
  state: string;
}

export interface FarmerProfile {
  name: string;
  phone: string;
  farmSize: FarmSize;
  crops: string[];
  location: string;
  language: AppLanguage;
  locationData?: LocationData;
}

export interface AssistantResponse {
  title: string;
  summary: string;
  keyPoints: string[];
  instructions: string[];
  dosage?: string;
  safetyNotes?: string;
  citation: string;
  confidence: 'High' | 'Medium' | 'Low';
  confidenceReason?: string;
  isLowConfidence?: boolean;
}

export interface MarketPrice {
  id: string;
  cropName: string;
  marketName: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  distance: number;
  location: { lat: number; lng: number };
}

export interface ColdStorage {
  id: string;
  name: string;
  capacity: string;
  cost: string;
  available: string;
  contact: string;
  distance: number;
  location: { lat: number; lng: number };
}

export interface Scheme {
  id: string;
  category: 'Insurance' | 'Subsidy' | 'Loan' | 'Irrigation' | 'Women Farmer';
  name: string;
  description: string;
  eligibility: string;
  benefits: string;
  link: string;
  states?: string[];
}

export interface DiagnosisResult {
  status: 'Healthy' | 'Disease' | 'Pest' | 'Deficiency';
  diagnosis: string;
  confidence: number;
  recommendations: string[];
  voiceText: string;
}
