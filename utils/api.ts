import api from './axios';
import { Chat, Message, User } from '../types';

export const getChats = async (userId: number): Promise<Chat[]> => {
  try {
    const response = await api.get<Chat[]>("/chats");
    return response.data;
  } catch (error: any) {
    throw new Error(
        `Failed to fetch chats: ${JSON.stringify(error.response?.data || error.message)}`
    );
  }
};

export const getChatMessages = async (chatId: number): Promise<Message[]> => {
  const response = await api.get<Message[]>(`/chats/${chatId}/messages`);
  return response.data;
};

export const sendMessage = async (
    chatId: number,
    messageData: {
      content: string;
      chat_id: number;
      message_type: string;
    }
): Promise<Message> => {
  const response = await api.post<Message>(
      `/chats/${chatId}/messages`,
      messageData
  );
  return response.data;
};

export const createChat = async (
    participantIds: number[],
    name?: string
): Promise<Chat> => {
  const response = await api.post<Chat>("/chats", {
    participant_ids: participantIds,
    name,
    is_group: participantIds.length > 1
  });
  return response.data;
};

export const searchUsers = async (query: string): Promise<User[]> => {
  const response = await api.get<User[]>("/users/search", {
    params: { q: query }
  });
  return response.data;
};

export const updateUserProfile = async (
    userData: Partial<User>
): Promise<User> => {
  const response = await api.put<User>("/users/profile", userData);
  return response.data;
};
