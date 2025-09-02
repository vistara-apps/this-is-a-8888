import OpenAI from 'openai';

// Mock genetic trait dictionary
const traitDictionary = [
  {
    name: 'Eye Color',
    markers: ['rs12913832', 'rs1800407', 'rs16891982'],
    predictions: {
      'CC': { trait: 'Brown Eyes', confidence: 85 },
      'CT': { trait: 'Hazel Eyes', confidence: 70 },
      'TT': { trait: 'Blue/Green Eyes', confidence: 90 }
    }
  },
  {
    name: 'Caffeine Sensitivity',
    markers: ['rs762551'],
    predictions: {
      'AA': { trait: 'Fast Caffeine Metabolizer', confidence: 80 },
      'AC': { trait: 'Moderate Caffeine Sensitivity', confidence: 75 },
      'CC': { trait: 'Slow Caffeine Metabolizer', confidence: 85 }
    }
  },
  {
    name: 'Lactose Tolerance',
    markers: ['rs4988235'],
    predictions: {
      'CC': { trait: 'Lactose Intolerant', confidence: 90 },
      'CT': { trait: 'Reduced Lactose Tolerance', confidence: 70 },
      'TT': { trait: 'Lactose Tolerant', confidence: 95 }
    }
  },
  {
    name: 'Athletic Performance',
    markers: ['rs1815739'],
    predictions: {
      'CC': { trait: 'Enhanced Power Performance', confidence: 80 },
      'CT': { trait: 'Balanced Athletic Ability', confidence: 65 },
      'TT': { trait: 'Enhanced Endurance Performance', confidence: 75 }
    }
  }
];

// Mock SNP detection patterns
const snpPatterns = [
  { sequence: 'ATCGATCG', description: 'Common polymorphism associated with eye pigmentation' },
  { sequence: 'GCTAGCTA', description: 'Metabolic pathway variant affecting caffeine processing' },
  { sequence: 'TTAATTAA', description: 'Lactase persistence allele' },
  { sequence: 'CGGCCGGC', description: 'Muscle fiber type determinant' }
];

export const analyzeGeneticData = async (file) => {
  // Simulate file reading and analysis
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Mock FASTA content analysis
  const mockSnpsFound = Math.floor(Math.random() * 20) + 15;
  const mockTraits = [];
  const mockPatterns = [];
  
  // Generate random trait predictions
  traitDictionary.forEach(trait => {
    const randomGenotype = ['CC', 'CT', 'TT'][Math.floor(Math.random() * 3)];
    const prediction = trait.predictions[randomGenotype];
    
    if (prediction) {
      mockTraits.push({
        name: trait.name,
        prediction: prediction.trait,
        confidence: prediction.confidence + Math.floor(Math.random() * 10) - 5,
        marker: trait.markers[0],
        genotype: randomGenotype
      });
    }
  });
  
  // Generate random patterns
  snpPatterns.forEach((pattern, index) => {
    if (Math.random() > 0.3) { // 70% chance to include each pattern
      mockPatterns.push({
        sequence: pattern.sequence,
        description: pattern.description,
        position: Math.floor(Math.random() * 1000000) + 1000
      });
    }
  });
  
  return {
    filename: file.name,
    analysisDate: new Date().toLocaleDateString(),
    processingTime: '2.3 seconds',
    snpsFound: mockSnpsFound,
    traits: mockTraits,
    patterns: mockPatterns
  };
};

// Function to use OpenAI for enhanced analysis (commented out for demo)
export const enhancedAnalysisWithAI = async (fastaContent) => {
  try {
    const openai = new OpenAI({
      apiKey: process.env.VITE_OPENAI_API_KEY || process.env.VITE_OPENROUTER_API_KEY,
      baseURL: "https://openrouter.ai/api/v1",
      dangerouslyAllowBrowser: true,
    });

    const response = await openai.chat.completions.create({
      model: "google/gemini-2.0-flash-001",
      messages: [
        {
          role: "system",
          content: "You are a genetic analysis expert. Analyze FASTA sequences and identify potential SNPs and genetic markers."
        },
        {
          role: "user", 
          content: `Analyze this FASTA sequence and identify potential genetic markers: ${fastaContent.substring(0, 1000)}`
        }
      ],
      max_tokens: 1000
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('AI analysis failed:', error);
    return null;
  }
};