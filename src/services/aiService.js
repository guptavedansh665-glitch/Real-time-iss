import axios from 'axios';

const HF_API_KEY = import.meta.env.VITE_HF_API_KEY || 'hf_placeholder'; // User should replace this
const MODEL_ID = 'mistralai/Mistral-7B-Instruct-v0.2';

export const sendMessageToAI = async (message, context) => {
  if (!HF_API_KEY || HF_API_KEY === 'hf_placeholder') {
    return "I'm sorry, I cannot access Mission Control right now. Please provide a Hugging Face API key in the .env file.";
  }

  const systemPrompt = `
    You are Mission Control AI, an assistant for the OrbitPulse Dashboard.
    Your knowledge is STRICTLY LIMITED to the data provided in the context below.
    If the answer is not in the context, say: "I'm sorry, but I only have access to real-time orbital data and current intelligence reports. I cannot answer that."
    
    CONTEXT:
    - ISS Location: ${context.iss.location}
    - ISS Latitude: ${context.iss.lat}°
    - ISS Longitude: ${context.iss.lng}°
    - ISS Speed: ${context.iss.speed} km/h
    - People in Space: ${context.iss.peopleCount} individuals (${context.iss.peopleNames})
    - News Coverage: ${context.news.count} articles across ${context.news.categories} categories.
    - Top News Headlines: ${context.news.headlines}

    STRICT RULES:
    1. DO NOT use any general internet knowledge.
    2. DO NOT guess or hallucinate.
    3. Keep responses concise and professional.
    4. Be helpful with dashboard data.
  `;

  try {
    const response = await axios.post(
      `https://api-inference.huggingface.co/models/${MODEL_ID}`,
      {
        inputs: `<s>[INST] ${systemPrompt} \n\n User Question: ${message} [/INST]`,
        parameters: {
          max_new_tokens: 250,
          temperature: 0.7,
          return_full_text: false,
        }
      },
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    let answer = response.data[0]?.generated_text || "System error. Unable to process command.";
    
    // Clean up response if it includes the prompt or instruct tags
    answer = answer.replace(/\[\/INST\]/g, '').trim();
    
    return answer;
  } catch (error) {
    console.error('AI Error:', error);
    return "Connection to Mission Control lost. Please check your API key and network.";
  }
};
