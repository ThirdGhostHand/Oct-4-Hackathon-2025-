import React, { useState, useEffect, useRef } from 'react';
import './Chat.css';

const Chat = () => {
  const [ws, setWs] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const port = window.location.port ? `:${window.location.port}` : '';
    const websocket = new WebSocket(`${protocol}//${window.location.hostname}${port}/ws`);

    websocket.onopen = () => {
      setIsConnected(true);
      console.log('Connected to WebSocket');
      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: 'PredictDX',
        text: 'Hello! I\'m PredictDX, your medical diagnostic assistant. How can I help you today?',
        type: 'agent'
      }]);
    };

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'response') {
        setIsTyping(false);
        setMessages(prev => [...prev, {
          id: Date.now(),
          sender: 'PredictDX',
          text: data.content,
          type: 'agent'
        }]);
      }
    };

    websocket.onclose = () => {
      setIsConnected(false);
      console.log('Disconnected from WebSocket');
      // Try to reconnect after 3 seconds
      setTimeout(() => {
        window.location.reload();
      }, 3000);
    };

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    setWs(websocket);

    return () => {
      websocket.close();
    };
  }, []);

  const sendMessage = () => {
    if (inputValue.trim() && isConnected && ws) {
      // Add user message to chat
      const userMessage = {
        id: Date.now(),
        sender: 'You',
        text: inputValue,
        type: 'user'
      };
      
      setMessages(prev => [...prev, userMessage]);
      
      // Clear input
      setInputValue('');
      
      // Show typing indicator
      setIsTyping(true);
      
      // Send message to backend
      ws.send(JSON.stringify({
        type: 'message',
        content: inputValue
      }));
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        PredictDX
      </div>
      <div className="chat-messages">
        {messages.map((message) => (
          <div 
            key={message.id} 
            className={`message ${message.type}-message`}
          >
            {message.text}
          </div>
        ))}
        {isTyping && (
          <div className="message agent-message typing-indicator">
            <div className="typing-dots">
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="chat-input">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your symptoms or medical questions..."
          disabled={!isConnected}
        />
        <button 
          onClick={sendMessage} 
          disabled={!isConnected || !inputValue.trim()}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default Chat;
