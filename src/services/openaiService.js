import OpenAI from 'openai';

// Initialize OpenAI client
const apiKey = import.meta.env.VITE_OPENAI_API_KEY || import.meta.env.VITE_OPENROUTER_API_KEY;
const useOpenRouter = !!import.meta.env.VITE_OPENROUTER_API_KEY;

if (!apiKey) {
  console.error('Missing OpenAI API key. Please check your .env file.');
}

const openai = new OpenAI({
  apiKey: apiKey || 'dummy-key',
  baseURL: useOpenRouter ? "https://openrouter.ai/api/v1" : undefined,
  dangerouslyAllowBrowser: true,
});

// Rate limiting configuration
const MAX_REQUESTS_PER_MINUTE = 10;
const requestTimestamps = [];

// Check rate limit
const checkRateLimit = () => {
  const now = Date.now();
  // Remove timestamps older than 1 minute
  const oneMinuteAgo = now - 60 * 1000;
  while (requestTimestamps.length > 0 && requestTimestamps[0] < oneMinuteAgo) {
    requestTimestamps.shift();
  }
  
  // Check if we've hit the rate limit
  if (requestTimestamps.length >= MAX_REQUESTS_PER_MINUTE) {
    throw new Error('Rate limit exceeded. Please try again later.');
  }
  
  // Add current timestamp
  requestTimestamps.push(now);
};

// Analyze genetic data with OpenAI
export const analyzeGeneticData = async (fastaContent, options = {}) => {
  try {
    checkRateLimit();
    
    const {
      maxTokens = 1000,
      temperature = 0.7,
      model = useOpenRouter ? "google/gemini-2.0-flash-001" : "gpt-3.5-turbo",
      detailedAnalysis = false
    } = options;
    
    // Truncate FASTA content to avoid token limits
    const truncatedContent = fastaContent.substring(0, 1000);
    
    // Create system prompt based on analysis type
    const systemPrompt = detailedAnalysis
      ? "You are a genetic analysis expert. Analyze FASTA sequences in detail, identifying potential SNPs, genetic markers, and their implications. Provide comprehensive insights about the genetic data."
      : "You are a genetic analysis expert. Analyze FASTA sequences and identify potential SNPs and genetic markers. Provide insights in a concise, educational manner that would be interesting to a non-expert. Focus on fun, engaging interpretations rather than clinical significance.";
    
    // Create user prompt based on analysis type
    const userPrompt = detailedAnalysis
      ? `Analyze this FASTA sequence and provide a detailed analysis of potential genetic markers, SNPs, and their implications: ${truncatedContent}`
      : `Analyze this FASTA sequence and identify potential genetic markers. Provide 3-5 interesting insights about what this genetic data might suggest about traits like appearance, food preferences, or personality. Keep it fun and educational: ${truncatedContent}`;
    
    const response = await openai.chat.completions.create({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      max_tokens: maxTokens,
      temperature
    });
    
    return response.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI analysis failed:', error);
    throw new Error(`AI analysis failed: ${error.message}`);
  }
};

// Generate trait descriptions
export const generateTraitDescription = async (trait, genotype) => {
  try {
    checkRateLimit();
    
    const response = await openai.chat.completions.create({
      model: useOpenRouter ? "google/gemini-2.0-flash-001" : "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a genetic counselor explaining genetic traits in a fun, accessible way. Keep explanations concise, educational, and engaging for non-experts."
        },
        {
          role: "user",
          content: `Explain what having the ${genotype} genotype for ${trait} might mean in terms of traits or characteristics. Keep it fun, educational, and under 100 words.`
        }
      ],
      max_tokens: 150,
      temperature: 0.7
    });
    
    return response.choices[0].message.content;
  } catch (error) {
    console.error('Trait description generation failed:', error);
    return `This genotype is associated with variations in ${trait}.`;
  }
};

// Generate personalized insights
export const generatePersonalizedInsights = async (traits) => {
  try {
    checkRateLimit();
    
    const traitSummary = traits.map(t => `${t.name}: ${t.prediction}`).join(', ');
    
    const response = await openai.chat.completions.create({
      model: useOpenRouter ? "google/gemini-2.0-flash-001" : "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a genetic counselor providing personalized insights based on genetic traits. Keep your response fun, engaging, and educational without making medical claims."
        },
        {
          role: "user",
          content: `Based on these genetic traits (${traitSummary}), provide 3 fun, personalized insights about how these traits might interact or influence preferences or characteristics. Keep it light-hearted and educational.`
        }
      ],
      max_tokens: 250,
      temperature: 0.8
    });
    
    return response.choices[0].message.content;
  } catch (error) {
    console.error('Personalized insights generation failed:', error);
    return "Personalized insights could not be generated at this time.";
  }
};

export default {
  analyzeGeneticData,
  generateTraitDescription,
  generatePersonalizedInsights
};

