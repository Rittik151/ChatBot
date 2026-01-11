import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import botAvatar from './assets/ai.png';
import userAvatar from './assets/user.png';

function App() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { text: "Hello! How can I help with your health queries today?", sender: "bot" }
  ]);

  const chatBoxRef = useRef(null);

  const avatars = {
    bot: botAvatar,
    user: userAvatar,
  };

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { text: input, sender: "user" }];
    const typingMessage = { text: '...', sender: 'bot', typing: true };
    setMessages([...newMessages, typingMessage]);
    setInput('');

    await new Promise((resolve) => setTimeout(resolve, 1000));

    try {
      const chatMessages = newMessages.map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      }));

      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: chatMessages }),
      });
      const data = await response.json();
      setMessages([...newMessages, { text: data.reply, sender: "bot" }]);
    } catch (error) {
      setMessages([...newMessages, { text: "Error connecting to server.", sender: "bot" }]);
    }
  };

  return (
    <div className="chat-container">
      <header className="navbar">
        <div className="navbar-center">Orbix</div>
      </header>
      <div className="chat-box" ref={chatBoxRef}>
        {messages.map((msg, i) => (
          <div key={i} className={`message-container ${msg.sender}`}>
            <img
              src={avatars[msg.sender]}
              alt={msg.sender === 'bot' ? 'AI avatar' : 'User avatar'}
              className="message-image"
            />
            <div className={`message ${msg.sender} ${msg.typing ? 'typing' : ''}`}>
              {msg.typing ? (
                <div className="typing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              ) : (
                msg.text
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="input-area">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Ask anything"
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

export default App;