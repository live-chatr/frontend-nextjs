export interface User {
  id: number;
  email: string;
  phone: string;
  name: string;
  profile_picture?: string;
  created_at: string;
}

export interface Message {
  id: number;
  chat_id: number;
  sender_id: number;
  content: string;
  message_type: string;
  media_url?: string;
  sent_at: string;
  read_at?: string;
}

export interface Chat {
  id: number;
  name?: string;
  is_group: boolean;
  created_at: string;
  participants: User[];
  last_message?: Message;
}

export interface AuthFormData {
  email: string;
  phone: string;
  name: string;
  password: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface WebSocketMessage {
  type: string;
  user_id: number;
  content: string;
  chat_id: number;
}
