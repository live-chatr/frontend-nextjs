import { useState, useEffect, useRef, FormEvent } from 'react';
import Message from './Message';
import { getChatMessages, sendMessage } from '../utils/api';
import { useWebSocket } from '../hooks/useWebSocket';
import { Chat, User, Message as MessageType } from '../types';

interface ChatWindowProps {
  chat: Chat | null;
  user: User;
  onNewMessage?: () => void;
}

export default function ChatWindow({ chat, user, onNewMessage }: ChatWindowProps) {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [newMessage, setNewMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { sendMessage: sendWsMessage, lastMessage } = useWebSocket(user?.id);

  useEffect(() => {
    if (chat) {
      loadMessages();
    } else {
      setMessages([]);
    }
  }, [chat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (lastMessage && lastMessage.chat_id === chat?.id) {
      const newMsg: MessageType = {
        id: Date.now(), // Temporary ID
        chat_id: lastMessage.chat_id,
        sender_id: lastMessage.user_id,
        content: lastMessage.content,
        message_type: 'text',
        sent_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, newMsg]);
      if (onNewMessage) onNewMessage();
    }
  }, [lastMessage, chat, onNewMessage]);

  const loadMessages = async (): Promise<void> => {
    if (!chat) return;
    
    try {
      setLoading(true);
      const chatMessages = await getChatMessages(chat.id);
      setMessages(chatMessages);
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = (): void => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (!newMessage.trim() || !chat) return;

    const messageContent = newMessage.trim();
    const messageData = {
      content: messageContent,
      chat_id: chat.id,
      message_type: 'text' as const
    };

    try {
      // Clear input immediately
      setNewMessage('');
      
      // Send via WebSocket for real-time
      sendWsMessage(JSON.stringify({
        type: 'message',
        user_id: user.id,
        ...messageData
      }));

      // Also send via API for persistence
      const savedMessage = await sendMessage(chat.id, messageData);
      
      // Update local state with saved message
      setMessages(prev => [...prev, savedMessage]);
      
      if (onNewMessage) onNewMessage();
    } catch (error) {
      console.error('Error sending message:', error);
      // Restore message if failed
      setNewMessage(messageContent);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  if (!chat) {
    return (
      <div className="chat-window empty">
        <div className="empty-state">
          <div className="empty-icon">💬</div>
          <h3>Select a chat to start messaging</h3>
          <p>Choose a conversation from the sidebar or start a new one</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="chat-contact-info">
          <div className="contact-avatar">
            {chat.is_group ? '👥' : '👤'}
          </div>
          <div className="contact-details">
            <h3>{chat.name || chat.participants.filter(p => p.id !== user.id).map(p => p.name).join(', ')}</h3>
            <p className="contact-status">{chat.participants.length} participants</p>
          </div>
        </div>
        <div className="chat-actions">
          <button className="action-btn">📹</button>
          <button className="action-btn">📞</button>
          <button className="action-btn">⋮</button>
        </div>
      </div>
      
      <div className="messages-container">
        {loading ? (
          <div className="loading-messages">Loading messages...</div>
        ) : (
          <>
            <div className="date-divider">
              <span>Today</span>
            </div>
            {messages.map(message => (
              <Message 
                key={message.id} 
                message={message} 
                isOwn={message.sender_id === user.id}
              />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <form onSubmit={handleSendMessage} className="message-input-form">
        <div className="input-actions">
          <button type="button" className="emoji-btn">😊</button>
          <button type="button" className="attach-btn">📎</button>
        </div>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
          className="message-input"
        />
        <button 
          type="submit" 
          className="send-btn"
          disabled={!newMessage.trim()}
        >
          {newMessage.trim() ? 'Send' : '⏎'}
        </button>
      </form>
    </div>
  );
}
