/**
 * Main Application Logic
 */

class SpacifyApp {
    constructor() {
        // State
        this.currentImage = null;
        this.sceneData = null;
        this.scene3D = null;

        // DOM Elements
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.analyzeBtn = document.getElementById('analyzeBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.uploadSection = document.getElementById('uploadSection');
        this.referenceSection = document.getElementById('referenceSection');
        this.legendSection = document.getElementById('legendSection');
        this.referenceImage = document.getElementById('referenceImage');
        this.chatMessages = document.getElementById('chatMessages');
        this.chatInput = document.getElementById('chatInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.loadingText = document.getElementById('loadingText');
        this.sceneInfo = document.getElementById('sceneInfo');
        this.canvas = document.getElementById('canvas3d');

        this.init();
    }

    /**
     * Initialize application
     */
    async init() {
        // Initialize 3D scene
        this.scene3D = new Scene3D(this.canvas);

        // Setup event listeners
        this.setupEventListeners();

        // Check backend health
        await this.checkBackendHealth();
    }

    /**
     * Check if backend is running
     */
    async checkBackendHealth() {
        try {
            await API.healthCheck();
            console.log('Backend connection successful');
        } catch (error) {
            this.addAssistantMessage(
                'Cannot connect to backend server. Please make sure the Flask server is running on http://localhost:5000',
                true
            );
        }
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Upload area click
        this.uploadArea.addEventListener('click', () => {
            this.fileInput.click();
        });

        // File input change
        this.fileInput.addEventListener('change', (e) => {
            this.handleFileSelect(e.target.files[0]);
        });

        // Drag and drop
        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadArea.classList.add('drag-over');
        });

        this.uploadArea.addEventListener('dragleave', () => {
            this.uploadArea.classList.remove('drag-over');
        });

        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('drag-over');
            const file = e.dataTransfer.files[0];
            this.handleFileSelect(file);
        });

        // Analyze button
        this.analyzeBtn.addEventListener('click', () => {
            this.analyzeFloorPlan();
        });

        // Reset button
        this.resetBtn.addEventListener('click', () => {
            this.reset();
        });

        // Chat send button
        this.sendBtn.addEventListener('click', () => {
            this.sendChatMessage();
        });

        // Chat input enter key
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendChatMessage();
            }
        });
    }

    /**
     * Handle file selection
     */
    handleFileSelect(file) {
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            return;
        }

        this.currentImage = file;
        this.analyzeBtn.disabled = false;

        // Show preview
        const reader = new FileReader();
        reader.onload = (e) => {
            this.referenceImage.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    /**
     * Analyze floor plan
     */
    async analyzeFloorPlan() {
        if (!this.currentImage) return;

        this.showLoading('Analyzing floor plan with AI...');

        try {
            const sceneData = await API.analyzeFloorPlan(this.currentImage);
            this.sceneData = sceneData;

            // Render 3D scene
            this.scene3D.renderScene(sceneData);

            // Update UI
            this.uploadSection.style.display = 'none';
            this.referenceSection.style.display = 'block';
            this.legendSection.style.display = 'block';
            this.updateSceneInfo();

            // Enable chat
            this.chatInput.disabled = false;
            this.sendBtn.disabled = false;

            // Add success message
            this.addAssistantMessage(
                `Floor plan analyzed successfully. Found ${sceneData.objects?.length || 0} furniture items. You can now chat with me to modify the layout.`
            );

            this.hideLoading();
        } catch (error) {
            console.error('Error analyzing floor plan:', error);
            this.addAssistantMessage(
                `Error: ${error.message}. Please try again or use a different image.`,
                true
            );
            this.hideLoading();
        }
    }

    /**
     * Send chat message
     */
    async sendChatMessage() {
        const message = this.chatInput.value.trim();
        if (!message || !this.sceneData) return;

        // Add user message
        this.addUserMessage(message);
        this.chatInput.value = '';

        this.showLoading('Processing your request...');

        try {
            const updatedScene = await API.sendChatMessage(message, this.sceneData);
            this.sceneData = updatedScene;

            // Update 3D scene
            this.scene3D.renderScene(updatedScene);
            this.updateSceneInfo();

            // Add success message
            this.addAssistantMessage('Done. Room layout updated.');

            this.hideLoading();
        } catch (error) {
            console.error('Error processing chat:', error);
            this.addAssistantMessage(
                `Error: ${error.message}. Please try rephrasing your command.`,
                true
            );
            this.hideLoading();
        }
    }

    /**
     * Add user message to chat
     */
    addUserMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user-message';
        messageDiv.innerHTML = `<p>${this.escapeHtml(message)}</p>`;
        this.chatMessages.appendChild(messageDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    /**
     * Add assistant message to chat
     */
    addAssistantMessage(message, isError = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isError ? 'error-message' : 'assistant-message'}`;
        messageDiv.innerHTML = `<p>${message}</p>`;
        this.chatMessages.appendChild(messageDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    /**
     * Update scene info panel
     */
    updateSceneInfo() {
        if (!this.sceneData) return;

        const { room, objects, doors, windows } = this.sceneData;
        
        let html = `
            <p><strong>Room:</strong> ${room.width}m × ${room.length}m × ${room.height}m</p>
            <p><strong>Furniture:</strong> ${objects?.length || 0} items</p>
        `;

        if (objects && objects.length > 0) {
            html += '<p><strong>Items:</strong></p><ul style="margin-left: 20px; font-size: 0.85rem;">';
            objects.forEach(obj => {
                html += `<li>${obj.type} (${obj.id})</li>`;
            });
            html += '</ul>';
        }

        if (doors && doors.length > 0) {
            html += `<p><strong>Doors:</strong> ${doors.length}</p>`;
        }

        if (windows && windows.length > 0) {
            html += `<p><strong>Windows:</strong> ${windows.length}</p>`;
        }

        this.sceneInfo.innerHTML = html;
    }

    /**
     * Show loading overlay
     */
    showLoading(text = 'Processing...') {
        this.loadingText.textContent = text;
        this.loadingOverlay.style.display = 'flex';
    }

    /**
     * Hide loading overlay
     */
    hideLoading() {
        this.loadingOverlay.style.display = 'none';
    }

    /**
     * Reset application
     */
    reset() {
        this.currentImage = null;
        this.sceneData = null;
        this.fileInput.value = '';
        this.analyzeBtn.disabled = true;
        this.chatInput.disabled = true;
        this.sendBtn.disabled = true;
        
        this.uploadSection.style.display = 'block';
        this.referenceSection.style.display = 'none';
        this.legendSection.style.display = 'none';
        
        this.scene3D.clearScene();
        
        // Clear chat except welcome message
        const welcomeMessage = this.chatMessages.children[0];
        this.chatMessages.innerHTML = '';
        this.chatMessages.appendChild(welcomeMessage);
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new SpacifyApp();
});

