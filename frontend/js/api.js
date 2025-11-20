/**
 * API Module - Handles all backend communication
 */

const API_BASE_URL = 'http://localhost:5000/api';

const API = {
    /**
     * Analyze floor plan image using OpenAI Vision API
     * @param {File} imageFile - The floor plan image file
     * @returns {Promise<Object>} Scene data JSON
     */
    async analyzeFloorPlan(imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);

        const response = await fetch(`${API_BASE_URL}/analyze-floor-plan`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to analyze floor plan');
        }

        return await response.json();
    },

    /**
     * Send chat message to modify scene
     * @param {string} message - User's command
     * @param {Object} currentScene - Current scene data
     * @returns {Promise<Object>} Updated scene data JSON
     */
    async sendChatMessage(message, currentScene) {
        const response = await fetch(`${API_BASE_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: message,
                scene: currentScene
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to process chat message');
        }

        return await response.json();
    },

    /**
     * Health check to verify backend is running
     * @returns {Promise<Object>} Health status
     */
    async healthCheck() {
        try {
            const response = await fetch(`${API_BASE_URL}/health`);
            return await response.json();
        } catch (error) {
            throw new Error('Cannot connect to backend server');
        }
    }
};

