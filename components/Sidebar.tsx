import { User, Chat } from '../types';

interface SidebarProps {
  chats: Chat[];
  selectedChat: Chat | null;
  onSelectChat: (chat: Chat) => void;
  user: User;
  loading?: boolean;
}

export default function Sidebar({ 
  chats, 
  selectedChat, 
  onSelectChat, 
  user,
  loading = false 
}: SidebarProps) {
  const getChatName = (chat: Chat): string => {
    if (chat.name) return chat.name;
    if (chat.participants.length > 0) {
      const otherParticipants = chat.participants.filter(p => p.id !== user.id);
      return otherParticipants.map(p => p.name).join(', ');
    }
    return 'Unknown Chat';
  };

  const getLastMessagePreview = (chat: Chat): string => {
    if (!chat.last_message) return 'No messages yet';
    return chat.last_message.content.length > 30 
      ? `${chat.last_message.content.substring(0, 30)}...`
      : chat.last_message.content;
  };

  if (loading) {
    return (
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>WhatsApp Clone</h2>
          <div className="user-info">
            <span>{user.name}</span>
          </div>
        </div>
        <div className="loading-chats">Loading chats...</div>
      </div>
    );
  }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>WhatsApp Clone</h2>
        <div className="user-info">
          <img 
            src={user.profile_picture || '/default-avatar.png'} 
            alt={user.name}
            className="user-avatar"
          />
          <span>{user.name}</span>
        </div>
      </div>
      <div className="chat-search">
        <input type="text" placeholder="Search chats..." />
      </div>
      <div className="chat-list">
        {chats.map(chat => (
          <div
            key={chat.id}
            className={`chat-item ${selectedChat?.id === chat.id ? 'active' : ''}`}
            onClick={() => onSelectChat(chat)}
          >
            <div className="chat-avatar">
              {chat.is_group ? '👥' : '👤'}
            </div>
            <div className="chat-info">
              <div className="chat-header">
                <h3>{getChatName(chat)}</h3>
                {chat.last_message && (
                  <span className="message-time">
                    {new Date(chat.last_message.sent_at).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                )}
              </div>
              <p className="last-message">{getLastMessagePreview(chat)}</p>
              {chat.last_message && !chat.last_message.read_at && (
                <span className="unread-badge"></span>
              )}
            </div>
          </div>
        ))}
        {chats.length === 0 && (
          <div className="empty-chats">
            No chats yet. Start a new conversation!
          </div>
        )}
      </div>
      <button className="new-chat-btn">
        + New Chat
      </button>
    </div>
  );
}
