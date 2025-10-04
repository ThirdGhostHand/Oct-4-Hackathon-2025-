class PredictDXApp {
    constructor() {
        this.ws = null;
        this.isConnected = false;
        this.initializeElements();
        this.setupEventListeners();
        this.connectWebSocket();
    }

    initializeElements() {
        this.chatContainer = document.querySelector('.chat-container');
        this.chatMessages = document.querySelector('.chat-messages');
        this.messageInput = document.querySelector('.chat-input input');
        this.sendButton = document.querySelector('.chat-input button');
    }

    setupEventListeners() {
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
    }

    connectWebSocket() {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const port = window.location.port ? `:${window.location.port}` : '';
        this.ws = new WebSocket(`${protocol}//${window.location.hostname}${port}/ws`);

        this.ws.onopen = () => {
            this.isConnected = true;
            console.log('Connected to WebSocket');
            this.addMessage('PredictDX', 'Hello! I\'m PredictDX, your medical diagnostic assistant. How can I help you today?', 'agent');
        };

        this.ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'response') {
                this.removeTypingIndicator();
                this.addMessage('PredictDX', data.content, 'agent');
            }
        };

        this.ws.onclose = () => {
            this.isConnected = false;
            console.log('Disconnected from WebSocket');
            // Try to reconnect after 3 seconds
            setTimeout(() => this.connectWebSocket(), 3000);
        };

        this.ws.onerror = (error) => {
            console.error('WebSocket error:', error);
        };
    }

    sendMessage() {
        const message = this.messageInput.value.trim();
        if (message && this.isConnected) {
            // Add user message to chat
            this.addMessage('You', message, 'user');
            
            // Clear input
            this.messageInput.value = '';
            
            // Show typing indicator
            this.showTypingIndicator();
            
            // Send message to backend
            this.ws.send(JSON.stringify({
                type: 'message',
                content: message
            }));
        }
    }

    addMessage(sender, text, type) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', `${type}-message`);
        messageElement.textContent = text;
        this.chatMessages.appendChild(messageElement);
        this.scrollToBottom();
    }

    showTypingIndicator() {
        const typingElement = document.createElement('div');
        typingElement.classList.add('message', 'agent-message', 'typing-indicator');
        typingElement.id = 'typing-indicator';
        typingElement.innerHTML = `
            <div class="typing-dots">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        this.chatMessages.appendChild(typingElement);
        this.scrollToBottom();
    }

    removeTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PredictDXApp();
});
