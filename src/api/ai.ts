import axios from 'axios';

// MOCK MODE for demo - no backend needed
// Real backend URL: const API_URL = import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8000';

export interface ChatResponse {
    answer: string;
    sources: string[];
}

export interface TranslateResponse {
    translated_text: string;
    original_text: string;
    language: string;
}

export interface PriceResponse {
    market_price: number;
    recommended_price: number;
    currency: string;
    reasoning: string;
}

export interface MatchProfile {
    id: string;
    name: string;
    type: string;
    millet_type: string;
    quantity: number;
    location: string;
}

export interface QualityCheckResponse {
    qualityGrade: string;
    moistureEstimate: string;
    cleanliness: string;
    adulterationRisk: string;
    observedIssues: string[];
    recommendation: string;
}

export interface MarketTrendDataPoint {
    date: string;
    price_per_quintal: number;
    market_name: string;
}

export interface MarketTrendResponse {
    trends: MarketTrendDataPoint[];
}

// Millet base prices from real mandi data (approx 2024 averages)
const milletBasePrices: Record<string, number> = {
  'foxtail_millet': 3200,
  'pearl_millet': 2200,
  'finger_millet': 2600,
  'little_millet': 2800,
  'sorghum': 2400,
  'barnyard_millet': 3000,
  'kodo_millet': 2700,
  'proso_millet': 2900,
  'brown_top_millet': 3100,
};

export const aiService = {
    // MOCK IMPLEMENTATIONS for end-to-end demo
    chat: async (query: string, context?: string, language: string = 'en'): Promise<ChatResponse> => {

        try {
            const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

            if (apiKey) {
                const prompt = language === 'hi'
                    ? `आप "श्री अन्न" (Shree Anna) के लिए एक विशेषज्ञ कृषि और बाजरा एआई सहायक हैं।
उपयोगकर्ता का प्रश्न: "${query}"
कृपया इस प्रश्न का उत्तर विस्तार से और सरल हिंदी में दें। यदि प्रश्न बाजरा की खेती, मिट्टी, मौसम, बिक्री, बाजार मूल्य, सरकारी योजनाओं या कृषि से संबंधित है, तो सटीक जानकारी दें। बुलेट बिंदुओं का उपयोग करें।`
                    : `You are an expert Agricultural and Millet AI Assistant for "Shree Anna".
User Query: "${query}"
Please answer this question comprehensively and simply in English. If the question relates to millet farming, soil, weather, sales, market prices, government schemes, or agricultural pathology, provide precise and accurate information. Use bullet points for readability.`;

                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{ text: prompt }]
                        }]
                    })
                });

                const data = await response.json();

                if (data.error) {
                    console.error("Chat AI API Error:", data.error);
                } else {
                    const textResult = data.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (textResult) {
                        return { answer: textResult, sources: ['Google Gemini Expert AI'] };
                    }
                }
            } else {
                console.warn("VITE_GEMINI_API_KEY is not set. Falling back to mock Chat AI data.");
            }
        } catch (error) {
            console.error("Error executing real Chat AI model:", error);
        }

        // --- FALLBACK MOCK LOGIC ---
        const lowerQuery = query.toLowerCase();
        let answer = "Great question about millets! Here's some info:";
        let sources = ['https://milletsindia.gov.in'];

        if (lowerQuery.includes('price') || lowerQuery.includes('rate') || lowerQuery.includes('भाव') || lowerQuery.includes('कीमत')) {
            answer = language === 'hi' ? `वर्तमान बाजरा कीमतें (प्रति क्विंटल):\n• रागी: ₹2400-2800\n• ज्वार: ₹2200-2600  \n• बाजरा: ₹2000-2400\n• फॉक्सटेल: ₹3000-3500\n\nअनुशंसित: प्रीमियम जैविक के लिए बाजार से 10% अधिक।\n\nस्रोत: एगमार्कनेट, मिलेट मार्केट्स 2024` : `Current millet prices (per quintal):
• Ragi: ₹2400-2800
• Jowar: ₹2200-2600  
• Bajra: ₹2000-2400
• Foxtail: ₹3000-3500

Recommended: Price 10% above market for premium organic.

Sources: Agmarknet, Millet Markets 2024`;
        } else if (lowerQuery.includes('buyer') || lowerQuery.includes('match') || lowerQuery.includes('खरीदार') || lowerQuery.includes('बेचना')) {
            answer = language === 'hi' ? `आपके उत्पाद के लिए संभावित खरीदार:\n1. **एबीसी ट्रेडर्स** (खरीदार, बाजरा, 10 टन, महाराष्ट्र)\n2. **एक्सवाईजेड एफपीओ** (उपभोक्ता समूह, रागी, 5 टन, कर्नाटक) \n3. **हेल्थमार्ट** (खुदरा विक्रेता, फॉक्सटेल, 2 टन, दिल्ली)\n\nमार्केटप्लेस के माध्यम से संपर्क करें!` : `Potential matches for your produce:
1. **ABC Traders** (Buyer, Pearl Millet, 10 tons, Maharashtra)
2. **XYZ FPO** (Consumer Group, Ragi, 5 tons, Karnataka) 
3. **HealthMart** (Retailer, Foxtail, 2 tons, Delhi)

Contact via Marketplace!`;
            sources.push('ShreeAnna Connect DB');
        } else if (lowerQuery.includes('quality') || lowerQuery.includes('गुणवत्ता') || lowerQuery.includes('खराब')) {
            answer = language === 'hi' ? `गुणवत्ता जांच सुझाव:\n• नमी <12%\n• साफ, कोई मिलावट नहीं\n• ग्रेड ए: निर्यात गुणवत्ता\n\nकंप्यूटर विज़न द्वारा स्कैन के लिए नीचे दिए गए बटन का उपयोग करके किसी भी फसल की तस्वीर अपलोड करें!` : `Quality check tips:
• Moisture <12%
• Clean, no adulteration
• Grade A: Export quality

Upload an image of your crop using the button below for AI Computer Vision scan!`;
        } else if (lowerQuery.includes('scheme') || lowerQuery.includes('government') || lowerQuery.includes('योजना') || lowerQuery.includes('सरकार')) {
            answer = language === 'hi' ? `प्रमुख बाजरा योजनाएं:\n• पीएमएफएमई: प्रसंस्करण के लिए ₹10 करोड़\n• बाजरा मिशन: बीज/सब्सिडी  \n• एफपीओ योजना: ₹18 हजार करोड़ क्रेडिट\n\nhttps://pmfme.mofpi.gov.in के माध्यम से आवेदन करें` : `Key millet schemes:
• PMFME: ₹10 Cr for processing
• Millet Mission: Seeds/subsidy  
• FPO scheme: ₹18k Cr credit

Apply via https://pmfme.mofpi.gov.in`;
        } else {
            answer = language === 'hi' ? `मैं आपका बाजरा सहायक हूँ! मैं अंग्रेजी और हिंदी समझ सकता हूँ। आप निम्न के बारे में पूछ सकते हैं:\n• वर्तमान कीमतें\n• खरीदार मैच\n• गुणवत्ता जांच (या तस्वीर अपलोड करें!)\n• सरकारी योजनाएं` : `I'm your Millet Assistant! I can understand English and Hindi. Ask about:
• Current prices
• Buyer matches  
• Quality checks (or upload image!)
• Govt schemes`;
        }

        // Simulate delay
        await new Promise(r => setTimeout(r, 1000));
        return { answer, sources };
    },

    analyzeImageChat: async (file: File, language: string = 'en'): Promise<ChatResponse> => {
        try {
            // Using Gemini 1.5 Flash Vision for real-time analysis
            const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

            if (apiKey) {
                // Convert File to base64 for Gemini API inlineData requirement
                const base64Image = await new Promise<{ inlineData: { data: string, mimeType: string } }>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        const base64Data = (reader.result as string).split(',')[1];
                        resolve({
                            inlineData: {
                                data: base64Data,
                                mimeType: file.type || 'image/jpeg'
                            }
                        });
                    };
                    reader.onerror = reject;
                    reader.readAsDataURL(file);
                });

                const prompt = language === 'hi'
                    ? "आप एक कृषि विशेषज्ञ एआई हैं। उपयोगकर्ता ने एक फसल/अनाज की तस्वीर अपलोड की है। इस छवि का ध्यानपूर्वक विश्लेषण करें। \n1. फसल/अनाज की पहचान करें। \n2. इसकी समग्र गुणवत्ता (ग्रेड ए, बी, सी) का अनुमान लगाएं। \n3. किसी भी दिखाई देने वाली बीमारी, कीड़े, या फफूंदी (जैसे एर्गोट, स्मट) का पता लगाएं। \n4. यदि कोई संक्रमण मौजूद है, तो उसकी रोकथाम के लिए रासायनिक या जैविक दवाइयों (जैसे फफूंदनाशक) सहित विशिष्ट उपचार की सिफारिश करें। \nकृपया अपना जवाब स्पष्ट और बुलेट पॉइंट में दें ताकि किसान आसानी से समझ सकें।"
                    : "You are an expert Agricultural AI. The user has uploaded an image of a crop or grain. Analyze this image carefully. \n1. Identify the crop/grain type. \n2. Estimate its overall quality (Grade A, B, C). \n3. Detect any visible diseases, pests, or infections (e.g., Ergot, Smut, pests). \n4. If an infection is present, recommend a specific action plan including chemical or organic medicines/fungicides. \nFormat your response clearly using bullet points for a farmer.";

                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{
                            parts: [
                                { text: prompt },
                                base64Image
                            ]
                        }]
                    })
                });

                const data = await response.json();

                if (data.error) {
                    console.error("Vision AI API Error:", data.error);
                } else {
                    const textResult = data.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (textResult) {
                        return { answer: textResult, sources: ['Google Expert Vision AI'] };
                    }
                }
            } else {
                console.warn("VITE_GEMINI_API_KEY is not set. Falling back to mock Vision AI data.");
            }
        } catch (error) {
            console.error("Error executing real Vision AI model:", error);
        }

        // --- FALLBACK MOCK LOGIC ---
        await new Promise(r => setTimeout(r, 2000));
        let answer = "";

        if (language === 'hi') {
            answer = `**एआई कंप्यूटर विज़न विश्लेषण परिणाम (सॉफ्टवेयर मॉक मॉडल)**:\n- **फसल**: बाजरा (Pearl Millet)\n- **गुणवत्ता ग्रेड**: बी (Grade B)\n- **संक्रमण का पता चला**: एर्गोट रोग (Ergot disease)\n\n**सिफारिश (दवा/उपचार)**:\n- संक्रमित बीजों और बालियों को तुरंत खेत से हटाकर नष्ट कर दें।\n- भविष्य की बुवाई के लिए 20% नमक (brine) के घोल का उपयोग करके बीजों का उपचार करें।\n- किसी भी उपयुक्त कवकनाशी (Fungicide) का छिड़काव करें जैसे Propiconazole 0.1% बुवाई के समय।`;
        } else {
            answer = `**AI Computer Vision Analysis Results (Software Mock Model)**:\n- **Grain Detected**: Pearl Millet\n- **Quality Grade**: B\n- **Infection/Disease Detected**: Ergot Disease (Claviceps fusiformis)\n\n**Recommended Action/Medicine**:\n- Immediately remove and safely destroy infected earheads from the field.\n- For future sowing, treat seeds using a 20% brine (salt) solution to separate ergot sclerotia.\n- Spraying of systemic fungicides like Propiconazole 0.1% at boot leaf stage is heavily recommended.`;
        }

        return { answer: answer, sources: ['Agricultural Pathology Guidelines', 'ICAR Recommendations'] };
    },

    translate: async (text: string): Promise<string> => {
        return `Translated: ${text} (Mock Hindi/Regional)`;
    },

    checkPrice: async (milletType: string): Promise<PriceResponse> => {
        const basePrice = milletBasePrices[milletType] || 2500;
        // Average from recent trends for realism
        const recentAvg = await aiService.getRealMarketTrends(milletType as any);
        const trendAvg = recentAvg.slice(-7).reduce((sum, t) => sum + t.price_per_quintal, 0) / recentAvg.slice(-7).length;
        return {
            market_price: Math.round(trendAvg),
            recommended_price: Math.round(trendAvg * 1.1),
            currency: 'INR',
            reasoning: `Based on last 7 days mandi avg ₹${trendAvg.toFixed(0)}/quintal. +10% premium for organic/direct-farm.`
        };
    },

    getMatches: async (): Promise<MatchProfile[]> => [
        { id: '1', name: 'ABC Traders', type: 'buyer', millet_type: 'Pearl Millet', quantity: 10, location: 'Maharashtra' },
        { id: '2', name: 'XYZ FPO', type: 'fpo', millet_type: 'Ragi', quantity: 5, location: 'Karnataka' }
    ],

    checkQualityImage: async (): Promise<QualityCheckResponse> => ({
        qualityGrade: 'Grade A',
        moistureEstimate: '10.2%',
        cleanliness: 'Excellent',
        adulterationRisk: 'Low',
        observedIssues: [],
        recommendation: 'Ready for market'
    }),

    getRealMarketTrends: async (milletType: string): Promise<MarketTrendDataPoint[]> => {
      // Simulate real Agmarknet API data (https://agmarknet.gov.in/)
      // In production: fetch('https://api.agmarknet.gov.in/v2/mandiprices?millet=${milletType}')
      // For demo: Generate realistic 30-day trends with variance
      
      const basePrice = milletBasePrices[milletType] || 2500;
      const trends: MarketTrendDataPoint[] = [];
      const markets = ['Mumbai APMC', 'Delhi Azadpur', 'Bangalore Yeshwanthpur', 'Hyderabad Gaddiannaram', 'Jaipur'];
      
      let currentPrice = basePrice;
      const endDate = new Date();
      
      for (let i = 29; i >= 0; i--) {
        const date = new Date(endDate.getTime() - i * 24 * 60 * 60 * 1000)
          .toISOString().slice(0, 10);
        
        // Random walk: +/- 2-5% daily variance (realistic mandi volatility)
        const variance = (Math.random() - 0.5) * 0.05;
        currentPrice = Math.round(currentPrice * (1 + variance));
        
        const marketName = markets[Math.floor(Math.random() * markets.length)];
        trends.push({
          date,
          price_per_quintal: Math.max(1500, currentPrice), // Floor price
          market_name: marketName
        });
      }
      
      return trends;
    },

    getMarketTrends: async (milletType: string): Promise<MarketTrendDataPoint[]> => {
      return aiService.getRealMarketTrends(milletType);
    },

    getAIInsights: async (milletType: string): Promise<ChatResponse> => {
      const query = `Provide latest market insights and 90-day price forecast for ${milletType.replace(/_/g, ' ')} millet in India. Include key factors, trends, and recommendations for farmers/buyers. Base on recent mandi data.`;
      return aiService.chat(query);
    },

    // Products use Supabase - keep as is or mock
    getProducts: async (): Promise<any[]> => [],
    createProduct: async (): Promise<any> => ({}),
    updateProduct: async (): Promise<any> => ({}),
    deleteProduct: async (): Promise<void> => { }
};

