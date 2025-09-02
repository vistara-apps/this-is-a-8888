import OpenAI from 'openai';
import { supabase } from './supabase';

// Genetic trait dictionary
const traitDictionary = [
  {
    name: 'Eye Color',
    markers: ['rs12913832', 'rs1800407', 'rs16891982'],
    predictions: {
      'CC': { trait: 'Brown Eyes', confidence: 85, description: 'You likely have brown eyes, the most common eye color worldwide. This is due to higher melanin production in your iris.' },
      'CT': { trait: 'Hazel Eyes', confidence: 70, description: 'You likely have hazel eyes, which can appear to shift between green and brown depending on lighting conditions.' },
      'TT': { trait: 'Blue/Green Eyes', confidence: 90, description: 'You likely have blue or green eyes, which result from lower melanin production in your iris, allowing light to scatter and create these colors.' }
    }
  },
  {
    name: 'Caffeine Sensitivity',
    markers: ['rs762551'],
    predictions: {
      'AA': { trait: 'Fast Caffeine Metabolizer', confidence: 80, description: 'Your body processes caffeine relatively quickly, meaning you may need more caffeine to feel its effects and it's less likely to disrupt your sleep if consumed later in the day.' },
      'AC': { trait: 'Moderate Caffeine Sensitivity', confidence: 75, description: 'You have an average response to caffeine, with moderate sensitivity to its stimulating effects.' },
      'CC': { trait: 'Slow Caffeine Metabolizer', confidence: 85, description: 'Your body processes caffeine more slowly, meaning you may feel its effects more strongly and for longer periods. You might be more sensitive to caffeine's effects on sleep.' }
    }
  },
  {
    name: 'Lactose Tolerance',
    markers: ['rs4988235'],
    predictions: {
      'CC': { trait: 'Lactose Intolerant', confidence: 90, description: 'You likely have difficulty digesting lactose, the sugar found in milk and dairy products, due to decreased lactase enzyme production after childhood.' },
      'CT': { trait: 'Reduced Lactose Tolerance', confidence: 70, description: 'You may have some ability to digest lactose, but might experience mild symptoms with high dairy consumption.' },
      'TT': { trait: 'Lactose Tolerant', confidence: 95, description: 'You likely maintain the ability to digest lactose into adulthood, allowing you to consume dairy products without digestive discomfort.' }
    }
  },
  {
    name: 'Athletic Performance',
    markers: ['rs1815739'],
    predictions: {
      'CC': { trait: 'Enhanced Power Performance', confidence: 80, description: 'Your muscle composition may favor fast-twitch muscle fibers, potentially giving you an advantage in power and sprint activities.' },
      'CT': { trait: 'Balanced Athletic Ability', confidence: 65, description: 'You likely have a balanced muscle composition, potentially allowing versatility across different types of physical activities.' },
      'TT': { trait: 'Enhanced Endurance Performance', confidence: 75, description: 'Your muscle composition may favor slow-twitch muscle fibers, potentially giving you an advantage in endurance activities.' }
    }
  },
  {
    name: 'Bitter Taste Perception',
    markers: ['rs713598'],
    predictions: {
      'GG': { trait: 'Strong Bitter Taste Perception', confidence: 88, description: 'You likely experience bitter flavors more intensely, which may affect your food preferences and aversions to certain bitter foods.' },
      'CG': { trait: 'Moderate Bitter Taste Perception', confidence: 75, description: 'You have an average sensitivity to bitter flavors.' },
      'CC': { trait: 'Reduced Bitter Taste Perception', confidence: 82, description: 'You may be less sensitive to bitter flavors, potentially making bitter foods more palatable to you.' }
    }
  },
  {
    name: 'Sleep Patterns',
    markers: ['rs1801260'],
    predictions: {
      'CC': { trait: 'Night Owl Tendency', confidence: 78, description: 'You may naturally prefer later bedtimes and have more energy in the evening hours.' },
      'CT': { trait: 'Average Sleep Patterns', confidence: 65, description: 'You likely have fairly neutral sleep preferences, without strong tendencies toward early or late hours.' },
      'TT': { trait: 'Early Bird Tendency', confidence: 80, description: 'You may naturally prefer earlier bedtimes and feel more energetic in the morning hours.' }
    }
  }
];

// SNP detection patterns
const snpPatterns = [
  { sequence: 'ATCGATCG', description: 'Common polymorphism associated with eye pigmentation' },
  { sequence: 'GCTAGCTA', description: 'Metabolic pathway variant affecting caffeine processing' },
  { sequence: 'TTAATTAA', description: 'Lactase persistence allele' },
  { sequence: 'CGGCCGGC', description: 'Muscle fiber type determinant' },
  { sequence: 'AGTCAGTC', description: 'Taste receptor variant affecting bitter taste perception' },
  { sequence: 'CTGACTGA', description: 'Circadian rhythm regulator affecting sleep patterns' },
  { sequence: 'GACTGACT', description: 'Neurotransmitter receptor variant linked to personality traits' },
  { sequence: 'TCAGTCAG', description: 'Metabolic enzyme variant affecting nutrient processing' }
];

// Parse FASTA file content
const parseFastaContent = (content) => {
  const lines = content.split('\n');
  let sequence = '';
  let header = '';
  
  // Extract header and sequence
  if (lines[0].startsWith('>')) {
    header = lines[0].substring(1).trim();
    sequence = lines.slice(1).join('').replace(/\s/g, '');
  } else {
    sequence = lines.join('').replace(/\s/g, '');
  }
  
  return { header, sequence };
};

// Find SNPs in sequence
const findSNPs = (sequence) => {
  // This is a simplified mock implementation
  // In a real application, this would involve comparing to a reference genome
  const mockSNPs = [];
  const snpPositions = [];
  
  // Generate random SNP positions
  const numSNPs = Math.floor(Math.random() * 20) + 15;
  for (let i = 0; i < numSNPs; i++) {
    const position = Math.floor(Math.random() * (sequence.length - 10)) + 10;
    if (!snpPositions.includes(position)) {
      snpPositions.push(position);
      
      // Generate a random SNP
      const bases = ['A', 'T', 'G', 'C'];
      const originalBase = sequence.charAt(position);
      const baseOptions = bases.filter(b => b !== originalBase);
      const variantBase = baseOptions[Math.floor(Math.random() * baseOptions.length)];
      
      mockSNPs.push({
        position,
        referenceBase: originalBase,
        variantBase,
        genotype: Math.random() > 0.5 ? `${originalBase}${variantBase}` : `${variantBase}${variantBase}`
      });
    }
  }
  
  return mockSNPs;
};

// Find patterns in sequence
const findPatterns = (sequence) => {
  const foundPatterns = [];
  
  snpPatterns.forEach(pattern => {
    if (Math.random() > 0.3) { // 70% chance to include each pattern
      // In a real implementation, we would search for the pattern in the sequence
      // For demo purposes, we're generating random positions
      foundPatterns.push({
        sequence: pattern.sequence,
        description: pattern.description,
        position: Math.floor(Math.random() * (sequence.length - pattern.sequence.length))
      });
    }
  });
  
  return foundPatterns;
};

// Predict traits based on SNPs
const predictTraits = (snps) => {
  const predictions = [];
  
  traitDictionary.forEach(trait => {
    // In a real implementation, we would match SNPs to markers
    // For demo purposes, we're generating random genotypes
    const randomGenotype = ['CC', 'CT', 'TT', 'AA', 'AC', 'GG', 'CG'][Math.floor(Math.random() * 7)];
    const prediction = trait.predictions[randomGenotype];
    
    if (prediction) {
      predictions.push({
        name: trait.name,
        prediction: prediction.trait,
        description: prediction.description,
        confidence: prediction.confidence + Math.floor(Math.random() * 10) - 5,
        marker: trait.markers[0],
        genotype: randomGenotype
      });
    }
  });
  
  return predictions;
};

// Main analysis function
export const analyzeGeneticData = async (file, userId = null) => {
  try {
    // Read file content
    const fileContent = await readFileContent(file);
    const { header, sequence } = parseFastaContent(fileContent);
    
    // Find SNPs and patterns
    const snps = findSNPs(sequence);
    const patterns = findPatterns(sequence);
    const traits = predictTraits(snps);
    
    // Optional: Enhance analysis with AI
    let aiAnalysis = null;
    try {
      aiAnalysis = await enhancedAnalysisWithAI(fileContent.substring(0, 1000));
    } catch (error) {
      console.warn('AI analysis failed, continuing with basic analysis:', error);
    }
    
    // Create result object
    const result = {
      filename: file.name,
      analysisDate: new Date().toISOString(),
      processingTime: `${(Math.random() * 3 + 1).toFixed(1)} seconds`,
      snpsFound: snps.length,
      traits,
      patterns,
      aiInsights: aiAnalysis,
      header,
      sequenceLength: sequence.length
    };
    
    // Save result to database if userId is provided
    if (userId) {
      try {
        await saveAnalysisResult(userId, result);
      } catch (error) {
        console.error('Failed to save analysis result:', error);
      }
    }
    
    return result;
  } catch (error) {
    console.error('Analysis failed:', error);
    throw new Error(`Analysis failed: ${error.message}`);
  }
};

// Helper function to read file content
const readFileContent = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(event.target.result);
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
  });
};

// Save analysis result to database
const saveAnalysisResult = async (userId, result) => {
  const { data, error } = await supabase
    .from('analysis_results')
    .insert([{
      user_id: userId,
      filename: result.filename,
      analysis_date: result.analysisDate,
      snps_found: result.snpsFound,
      traits: result.traits,
      patterns: result.patterns,
      ai_insights: result.aiInsights,
      sequence_length: result.sequenceLength
    }]);
  
  if (error) throw error;
  return data;
};

// Enhanced analysis with OpenAI
export const enhancedAnalysisWithAI = async (fastaContent) => {
  try {
    const openai = new OpenAI({
      apiKey: import.meta.env.VITE_OPENAI_API_KEY || import.meta.env.VITE_OPENROUTER_API_KEY,
      baseURL: import.meta.env.VITE_OPENROUTER_API_KEY ? "https://openrouter.ai/api/v1" : undefined,
      dangerouslyAllowBrowser: true,
    });

    const response = await openai.chat.completions.create({
      model: import.meta.env.VITE_OPENROUTER_API_KEY ? "google/gemini-2.0-flash-001" : "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a genetic analysis expert. Analyze FASTA sequences and identify potential SNPs and genetic markers. Provide insights in a concise, educational manner that would be interesting to a non-expert. Focus on fun, engaging interpretations rather than clinical significance."
        },
        {
          role: "user", 
          content: `Analyze this FASTA sequence and identify potential genetic markers. Provide 3-5 interesting insights about what this genetic data might suggest about traits like appearance, food preferences, or personality. Keep it fun and educational: ${fastaContent.substring(0, 1000)}`
        }
      ],
      max_tokens: 1000,
      temperature: 0.7
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('AI analysis failed:', error);
    return null;
  }
};

// Get user's analysis history
export const getUserAnalysisHistory = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('analysis_results')
      .select('*')
      .eq('user_id', userId)
      .order('analysis_date', { ascending: false });
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Failed to fetch analysis history:', error);
    throw error;
  }
};

// Get analysis by ID
export const getAnalysisById = async (analysisId) => {
  try {
    const { data, error } = await supabase
      .from('analysis_results')
      .select('*')
      .eq('id', analysisId)
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Failed to fetch analysis:', error);
    throw error;
  }
};
