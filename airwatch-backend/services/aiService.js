const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
const { HumanMessage } = require("@langchain/core/messages");

// Initialize Gemini
const model = new ChatGoogleGenerativeAI({
    modelName: "gemini-2.5-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    maxOutputTokens: 2048,
});

/**
 * Analyzes an image URL to determine if it depicts pollution.
 * @param {string} imageUrl - The URL of the image to analyze.
 * @returns {Promise<Object>} - Analysis result { isPollution, category, confidence, severity }
 */
const analyzeImage = async (imageUrl) => {
    try {

        const imageResponse = await fetch(imageUrl);
        const arrayBuffer = await imageResponse.arrayBuffer();
        const base64Image = Buffer.from(arrayBuffer).toString("base64");

        const message = new HumanMessage({
            content: [
                {
                    type: "text",
                    text: `You are an environmental AI expert. Analyze this image to detect air pollution or environmental hazards in Delhi NCR. 
                 Return a JSON object ONLY with the following structure (no markdown):
                 {
                   "isPollution": boolean, // true if smoke, garbage burning, dust, industrial manufacturing, traffic smog is visible
                   "category": string, // One of: "Burning", "Construction Dust", "Traffic", "Industrial", "Other", or "None"
                   "confidence": number, // 0.0 to 1.0
                   "severity": number // 1 to 10 (10 being hazardous)
                 }`
                },
                {
                    type: "image_url",
                    image_url: `data:image/jpeg;base64,${base64Image}` // Standard format for multimodal models
                }
            ]
        });

        const res = await model.invoke([message]);

        // Parse JSON from response text (handle potential markdown fences)
        let text = res.content.replace(/```json/g, '').replace(/```/g, '').trim();
        const analysis = JSON.parse(text);
        return analysis;

    } catch (error) {
        console.error("AI Analysis Error:", error);
        // Fallback if AI fails (don't block the post, but mark unverified)
        return {
            isPollution: false,
            category: "Other",
            confidence: 0,
            severity: 0
        };
    }
};

module.exports = { analyzeImage };
