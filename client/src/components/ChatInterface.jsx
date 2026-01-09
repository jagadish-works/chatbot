import React, { useState, useRef, useEffect } from 'react';
import './ChatInterface.css';

const ChatInterface = () => {
    const [messages, setMessages] = useState([
        { text: "Hello! I am your AI assistant. Ask me anything.", isUser: false }
    ]);
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!inputValue.trim()) return;

        const userMessage = inputValue.trim();
        setMessages(prev => [...prev, { text: userMessage, isUser: true }]);
        setInputValue("");
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:3000/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: userMessage }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessages(prev => [...prev, { text: data.reply, isUser: false }]);
            } else {
                setMessages(prev => [...prev, { text: "Error: " + (data.error || "Something went wrong"), isUser: false }]);
            }

        } catch (error) {
            console.error("Error:", error);
            setMessages(prev => [...prev, { text: "Sorry, I couldn't reach the server. Is it running?", isUser: false }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="chat-container">
            <div className="chat-header">
                <h1>AI Chatbot</h1>
            </div>

            <div className="messages-area">
                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`message ${msg.isUser ? 'user' : 'bot'}`}
                    >
                        {msg.text}
                    </div>
                ))}
                {isLoading && (
                    <div className="typing-indicator">
                        <div className="typing-dot"></div>
                        <div className="typing-dot"></div>
                        <div className="typing-dot"></div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="input-area">
                <form onSubmit={handleSubmit} className="input-form">
                    <input
                        type="text"
                        className="chat-input"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Type your message..."
                        disabled={isLoading}
                    />
                    <button type="submit" className="send-button" disabled={isLoading || !inputValue.trim()}>
                        Send
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatInterface;
