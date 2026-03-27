const axios = require('axios');

class AIController {
  constructor() {
    // The base URL of your Flask server from the .env file
    this.aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:5000/api/ai';
  }

  // Helper method to make requests to the AI service
  async fetchFromAIService(endpoint, res) {
    try {
      const response = await axios.get(`${this.aiServiceUrl}${endpoint}`);
      return res.status(200).json(response.data);
    } catch (error) {
      console.error(`Error fetching from AI Service (${endpoint}):`, error.message);
      
      // Handle cases where the Flask server is down or throws an error
      if (error.response) {
        return res.status(error.response.status).json(error.response.data);
      }
      return res.status(500).json({ error: 'AI Service is unreachable or failed.' });
    }
  }

  // ── Endpoints ───────────────────────────────────────────────
  
  getForecast = async (req, res) => {
    return this.fetchFromAIService('/forecast', res);
  };

  getChurnAnalysis = async (req, res) => {
    return this.fetchFromAIService('/churn', res);
  };

  getClustering = async (req, res) => {
    return this.fetchFromAIService('/clustering', res);
  };

  getPricingStrategy = async (req, res) => {
    return this.fetchFromAIService('/pricing', res);
  };

  getMarketingROI = async (req, res) => {
    return this.fetchFromAIService('/marketing', res);
  };
}

module.exports = new AIController();