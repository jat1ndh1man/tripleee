import api from '../api';
import { API_ENDPOINTS } from '../../constants/config';
import { Message } from '../types';

export const chatService = {
  // Initialize chat with a user
  initializeChat: async (userId: string): Promise<{
    conversation: any;
    otherUser: any;
  }> => {
    try {
      const response = await api.get(API_ENDPOINTS.CHAT(userId));
      return {
        conversation: response.data.conversation,
        otherUser: response.data.otherUser,
      };
    } catch (error: any) {
      console.error('Initialize chat error:', error);
      throw new Error(error.response?.data?.error || 'Failed to initialize chat');
    }
  },

  // Get messages
  getMessages: async (userId: string): Promise<Message[]> => {
    try {
      const response = await api.get(API_ENDPOINTS.MESSAGES(userId));
      return response.data.messages || [];
    } catch (error: any) {
      console.error('Get messages error:', error);
      throw new Error(error.response?.data?.error || 'Failed to fetch messages');
    }
  },

  // Send message
  sendMessage: async (
    userId: string,
    content: string,
    messageType: string = 'text'
  ): Promise<Message> => {
    try {
      const response = await api.post(API_ENDPOINTS.MESSAGES(userId), {
        content,
        message_type: messageType,
      });
      return response.data.message;
    } catch (error: any) {
      console.error('Send message error:', error);
      throw new Error(error.response?.data?.error || 'Failed to send message');
    }
  },
};