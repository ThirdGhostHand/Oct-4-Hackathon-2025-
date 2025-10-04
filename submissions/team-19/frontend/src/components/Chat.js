import React, { useState, useEffect, useRef } from "react";
import "./Chat.css";

const generateId = () => `${Date.now()}-${Math.random()}`;

const Chat = () => {
  const [isConnected, setIsConnected] = useState(true);
  const [messages, setMessages] = useState(() => [
    {
      id: generateId(),
      sender: "PredictDX",
      text: "Hello! I'm PredictDX, your medical diagnostic assistant. How can I help you today?",
      type: "agent",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const sendMessage = async () => {
    if (inputValue.trim() && isConnected) {
      const messageToSend = inputValue.trim();

      const userMessage = {
        id: generateId(),
        sender: "You",
        text: messageToSend,
        type: "user",
      };

      setMessages((prev) => [...prev, userMessage]);
      setInputValue("");
      setIsTyping(true);

      try {
        const response = await fetch("/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ message: messageToSend }),
        });

        const data = await response.json();

        if (response.ok && data.response) {
          setMessages((prev) => [
            ...prev,
            {
              id: generateId(),
              sender: "PredictDX",
              text: data.response,
              type: "agent",
            },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: generateId(),
              sender: "PredictDX",
              text: "Sorry, I encountered an error processing your request. Please try again.",
              type: "agent",
            },
          ]);
        }
      } catch (error) {
        console.error("Error sending message:", error);
        setMessages((prev) => [
          ...prev,
          {
            id: generateId(),
            sender: "PredictDX",
            text: "Sorry, I'm having trouble connecting to the server. Please check your connection and try again.",
            type: "agent",
          },
        ]);
      } finally {
        setIsTyping(false);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-header">PredictDX</div>
      <div className="chat-messages">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.type}-message`}>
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
