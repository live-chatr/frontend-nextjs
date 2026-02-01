import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import { getChats } from '../utils/api';
import { Chat } from '../types';

export default function ChatPage() {
  const { user } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (user) {
      loadChats();
    }
  }, [user]);

  const loadChats = async (): Promise<void> => {
    try {
      setLoading(true);
      const userChats = await getChats(user!.id);
      setChats(userChats);
      if (userChats.length > 0 && !selectedChat) {
        setSelectedChat(userChats[0]);
      }
    } catch (error) {
      console.error('Error loading chats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div>Please login first</div>;
  }

  return (
    <div className="chat-container">
      <Sidebar 
        chats={chats}
        selectedChat={selectedChat}
        onSelectChat={setSelectedChat}
        user={user}
        loading={loading}
      />
      <ChatWindow 
        chat={selectedChat}
        user={user}
        onNewMessage={loadChats}
      />
    </div>
  );
}
