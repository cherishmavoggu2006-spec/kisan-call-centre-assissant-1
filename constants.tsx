
import React from 'react';
import { KCCRecord, MarketPrice, ColdStorage, Scheme } from './types';

export const COLORS = {
  primary: '#1E6B3A', // Deep Green
  accent: '#D9825E',  // Terracotta
  bg: '#FFF7F0',      // Soft Cream
  card: '#FFFFFF',
  text: '#2D3748',
};

export const CROP_OPTIONS = [
  "Wheat", "Mustard", "Potato", "Cotton", "Rice", "Sugarcane", "Maize", "Onion", "Tomato", "Mango"
];

export const FARM_SIZES = ["Small", "Medium", "Large"];

export const MARKET_DATA: MarketPrice[] = [
  { id: 'm1', cropName: 'Wheat', marketName: 'Karnal Mandi', minPrice: 2125, maxPrice: 2275, modalPrice: 2200, distance: 12, location: { lat: 29.6857, lng: 76.9907 } },
  { id: 'm2', cropName: 'Mustard', marketName: 'Rewari Mandi', minPrice: 5100, maxPrice: 5450, modalPrice: 5300, distance: 45, location: { lat: 28.1835, lng: 76.6020 } },
  { id: 'm3', cropName: 'Potato', marketName: 'Agra Mandi', minPrice: 1200, maxPrice: 1500, modalPrice: 1350, distance: 88, location: { lat: 27.1767, lng: 78.0081 } },
  { id: 'm4', cropName: 'Wheat', marketName: 'Panipat Mandi', minPrice: 2100, maxPrice: 2300, modalPrice: 2250, distance: 35, location: { lat: 29.3909, lng: 76.9635 } },
  { id: 'm5', cropName: 'Onion', marketName: 'Lasalgaon Mandi', minPrice: 1800, maxPrice: 2400, modalPrice: 2100, distance: 650, location: { lat: 20.1479, lng: 74.2251 } },
];

export const COLD_STORAGE_DATA: ColdStorage[] = [
  { id: 'cs1', name: 'AgriSafe Cold Storage', capacity: '10,000 Q', cost: '₹120/Q', available: '2,500 Q', contact: '+91-9988776655', distance: 15, location: { lat: 29.6900, lng: 77.0100 } },
  { id: 'cs2', name: 'Kisan Seva Bhandar', capacity: '5,000 Q', cost: '₹110/Q', available: '500 Q', contact: '+91-9922114433', distance: 28, location: { lat: 29.5000, lng: 77.1000 } },
];

export const SCHEMES_DATA: Scheme[] = [
  { id: 's1', category: 'Insurance', name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)', description: 'Financial support to farmers suffering crop loss/damage arising out of unforeseen events.', eligibility: 'All farmers including sharecroppers and tenant farmers.', benefits: 'Lowest premium rates for farmers; full sum insured coverage.', link: 'https://pmfby.gov.in' },
  { id: 's2', category: 'Subsidy', name: 'PM-KISAN Samman Nidhi', description: 'Income support of ₹6,000 per year in three installments to all landholding farmer families.', eligibility: 'Landholding farmer families.', benefits: 'Direct benefit transfer to bank accounts.', link: 'https://pmkisan.gov.in' },
  { id: 's3', category: 'Loan', name: 'Kisan Credit Card (KCC)', description: 'Adequate and timely credit support from the banking system.', eligibility: 'All farmers - individuals/joint borrowers.', benefits: 'Low interest rates (4%); flexible repayment options.', link: 'https://pib.gov.in' },
  { id: 's4', category: 'Irrigation', name: 'PM Krishi Sinchai Yojana (PMKSY)', description: 'Per Drop More Crop - efficient water use at farm level.', eligibility: 'All farmers.', benefits: 'Subsidies for drip and sprinkler irrigation systems.', link: 'https://pmksy.gov.in' },
  { id: 's5', category: 'Women Farmer', name: 'Mahila Kisan Sashaktikaran Pariyojana (MKSP)', description: 'Empowering women in agriculture by making systematic investments.', eligibility: 'Women farmers/Self-Help Groups.', benefits: 'Technical knowledge and skill development.', link: 'https://mksp.dac.gov.in' },
];

export const KCC_DATASET: KCCRecord[] = [
  // Pest Management
  { id: 'P01', category: 'pest_management', crop: 'Mustard', question: "How to control aphids in mustard?", answer: "Apply Dimethoate 30% EC or Thiamethoxam 25% WG to control aphid infestation effectively.", dosage: "Dimethoate: 1 ml/litre of water; Thiamethoxam: 0.2g/litre of water.", safetyNotes: "Wear protective gloves and masks while spraying. Avoid spraying during high winds or midday heat." },
  { id: 'P02', category: 'pest_management', crop: 'Cotton', question: "How to manage bollworm in cotton?", answer: "Integrated Pest Management (IPM) including pheromone traps and spraying Chlorantraniliprole 18.5% SC.", dosage: "Chlorantraniliprole: 0.3 ml/litre of water.", safetyNotes: "Maintain 15 days interval between sprays. Ensure even coverage of leaves." },
  { id: 'P03', category: 'pest_management', crop: 'Rice', question: "Stem borer control in paddy/rice?", answer: "Apply Cartap Hydrochloride 4G granules in the standing water of the field.", dosage: "7.5 to 10 kg per acre.", safetyNotes: "Maintain 2-3 inches of water level for 4-5 days after application. Do not drain the field immediately." },
  { id: 'P04', category: 'disease_control', crop: 'Wheat', question: "Yellow rust management in wheat?", answer: "Spray Propiconazole 25% EC at the first appearance of pustules on leaves.", dosage: "1 ml per litre of water (200 ml in 200 litres per acre).", safetyNotes: "Repeat the spray after 15 days if the disease persists." },
  { id: 'P05', category: 'pest_management', crop: 'Tomato', question: "Whitefly control in tomato crops?", answer: "Install yellow sticky traps and spray Imidacloprid 17.8% SL.", dosage: "0.5 ml per litre of water.", safetyNotes: "Target the undersides of leaves where pests usually hide." },
  
  // Fertilizer Guidance
  { id: 'F01', category: 'fertilizer_guidance', crop: 'Wheat', question: "What fertilizer for flowering stage in wheat?", answer: "Apply a top dressing of Urea. If skipping Phosphorus earlier, use NPK 19:19:19 spray for better grain filling.", dosage: "Urea: 25-30 kg per acre; NPK 19:19:19: 1 kg per acre spray.", safetyNotes: "Apply Urea only if the soil has adequate moisture (irrigation)." },
  { id: 'F02', category: 'fertilizer_guidance', crop: 'Rice', question: "Fertilizer for tillering stage in paddy?", answer: "Apply Zinc Sulphate and Urea to boost active tillering and plant vigor.", dosage: "Zinc Sulphate: 10 kg/acre; Urea: 30 kg/acre.", safetyNotes: "Ensure weed control is completed before fertilizer application." },
  { id: 'F03', category: 'fertilizer_guidance', crop: 'Maize', question: "Vegetative stage fertilizer for maize?", answer: "Side-dress with Urea at the knee-high stage (approx 30-45 days after sowing).", dosage: "Urea: 40 kg per acre.", safetyNotes: "Place the fertilizer 5 cm away from the plant base to avoid leaf burn." },
  { id: 'F04', category: 'fertilizer_guidance', crop: 'Mustard', question: "Mustard pre-flowering fertilizer needs?", answer: "Apply the second half of nitrogen (Urea) and check for Sulfur deficiency.", dosage: "Urea: 20 kg per acre; Elemental Sulfur: 5 kg per acre.", safetyNotes: "Sulfur is critical for oil content in mustard seeds." },
  
  // Government & General
  { id: 'G01', category: 'government_schemes', question: "How to apply for PM Kisan Samman Nidhi?", answer: "Register at pmkisan.gov.in using Aadhaar, Land Records, and Bank account details.", safetyNotes: "Only eligible small and marginal farmers should apply. Double-check bank details for DBT." },
];

export const SAMPLE_QUERIES = [
  "Aphids in mustard control",
  "Wheat flowering fertilizer",
  "Cotton bollworm IPM",
  "Paddy tillering zinc apply",
  "PM Kisan registration help"
];

export const ICONS = {
  Leaf: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>,
  Tractor: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
  Mic: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>,
  Speaker: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>,
  User: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
  Home: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
  Market: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
  Scheme: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
};
