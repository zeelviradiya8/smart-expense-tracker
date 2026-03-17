import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Send, Sparkles } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const AIAssistant = () => {
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    const userMessage = message.trim();
    setMessage('');
    setLoading(true);

    // Add user message to chat
    setChatHistory((prev) => [...prev, { role: 'user', content: userMessage }]);

    try {
      const response = await axios.post(`${API_URL}/api/ai/command`, {
        message: userMessage,
      });

      const aiMessage = response.data.message || response.data.error || 'Something went wrong';
      
      // Add AI response to chat
      setChatHistory((prev) => [
        ...prev,
        { role: 'assistant', content: aiMessage, success: response.data.success },
      ]);

      if (response.data.success) {
        toast.success('Command executed successfully!');
      }
    } catch (error) {
      console.error('AI command error:', error);
      const errorMessage = error.response?.data?.details || error.response?.data?.error || 'Failed to process command';
      setChatHistory((prev) => [
        ...prev,
        { role: 'assistant', content: errorMessage, success: false },
      ]);
      toast.error('Failed to process command');
    } finally {
      setLoading(false);
    }
  };

  const examples = [
    'My father gave me 5000 rupees',
    'I spent 200 on food today',
    'I ate vadapav with Vraj Sujal and Jils for 160 rupees and I paid',
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl md:text-6xl font-heading font-bold tracking-tight text-foreground mb-2">
          AI Assistant
        </h1>
        <p className="text-muted-foreground">Tell me about your transactions in plain English</p>
      </div>

      {/* Examples */}
      <div className="card-dashboard">
        <h2 className="text-lg font-heading font-semibold mb-4 flex items-center gap-2">
          <Sparkles className="text-primary" size={20} />
          Try these examples:
        </h2>
        <div className="space-y-2">
          {examples.map((example, index) => (
            <button
              key={index}
              data-testid={`example-${index}`}
              onClick={() => setMessage(example)}
              className="block w-full text-left p-3 bg-muted/50 hover:bg-primary/10 rounded-lg text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              "{example}"
            </button>
          ))}
        </div>
      </div>

      {/* Chat History */}
      {chatHistory.length > 0 && (
        <div className="card-dashboard">
          <h2 className="text-lg font-heading font-semibold mb-4">Conversation</h2>
          <div className="space-y-4 max-h-96 overflow-y-auto" data-testid="chat-history">
            {chatHistory.map((msg, index) => (
              <div
                key={index}
                data-testid={`chat-message-${index}`}
                className={`p-4 rounded-xl ${
                  msg.role === 'user'
                    ? 'bg-primary/10 ml-auto max-w-md'
                    : msg.success
                    ? 'bg-secondary/10 mr-auto max-w-md'
                    : 'bg-accent/10 mr-auto max-w-md'
                }`}
              >
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  {msg.role === 'user' ? 'You' : 'AI Assistant'}
                </p>
                <p className="text-foreground">{msg.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Input Form */}
      <div className="card-dashboard">
        <form onSubmit={handleSubmit} className="space-y-4" data-testid="ai-chat-form">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              What happened?
            </label>
            <textarea
              data-testid="ai-message-input"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Example: I got 3000 rupees from mom as pocket money"
              rows={4}
              className="input-field w-full"
            />
          </div>
          <button
            type="submit"
            data-testid="send-ai-message-btn"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <Send size={20} />
            {loading ? 'Processing...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIAssistant;
