import api from '../api';

export interface Group {
  id: string;
  name: string;
  description: string | null;
  group_type: 'hotel' | 'city' | 'interest';
  destination: string | null;
  hotel_id: string | null;
  city: string | null;
  country: string | null;
  start_date: string | null;
  end_date: string | null;
  is_public: boolean;
  max_members: number;
  current_member_count: number;
  status: string;
  image_url: string | null;
  created_at: string;
  last_activity_at: string;
  creator: {
    id: string;
    full_name: string;
    profile_photos: string[];
  };
  hotel?: {
    name: string;
    city: string;
    country: string;
  };
  is_member: boolean;
  user_role?: string;
  unread_count: number;
}

export interface GroupMessage {
  id: string;
  group_id: string;
  sender_id: string;
  content: string;
  message_type: string;
  media_url: string | null;
  media_type: string | null;
  metadata: any;
  is_deleted: boolean;
  created_at: string;
  sender: {
    id: string;
    full_name: string;
    profile_photos: string[];
  };
}

export interface CreateGroupData {
  name: string;
  description?: string;
  group_type: 'hotel' | 'city' | 'interest';
  destination?: string;
  hotel_id?: string;
  city?: string;
  country?: string;
  start_date?: string;
  end_date?: string;
  is_public?: boolean;
  max_members?: number;
}

export const groupService = {
  // Get all groups
  getGroups: async (filters?: {
    type?: string;
    myGroups?: boolean;
  }): Promise<Group[]> => {
    try {
      const params = new URLSearchParams();
      if (filters?.type) params.append('type', filters.type);
      if (filters?.myGroups) params.append('myGroups', 'true');

      const response = await api.get(`/api/groups?${params.toString()}`);
      return response.data.groups || [];
    } catch (error: any) {
      console.error('Get groups error:', error);
      throw new Error(error.response?.data?.error || 'Failed to fetch groups');
    }
  },

  // Create a new group
  createGroup: async (groupData: CreateGroupData): Promise<Group> => {
    try {
      const response = await api.post('/api/groups', groupData);
      return response.data.group;
    } catch (error: any) {
      console.error('Create group error:', error);
      throw new Error(error.response?.data?.error || 'Failed to create group');
    }
  },

  // Join a group
  joinGroup: async (groupId: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await api.post(`/api/groups/${groupId}/join`);
      return response.data;
    } catch (error: any) {
      console.error('Join group error:', error);
      throw new Error(error.response?.data?.error || 'Failed to join group');
    }
  },

  // Leave a group
  leaveGroup: async (groupId: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await api.post(`/api/groups/${groupId}/leave`);
      return response.data;
    } catch (error: any) {
      console.error('Leave group error:', error);
      throw new Error(error.response?.data?.error || 'Failed to leave group');
    }
  },

  // Get group messages
  getGroupMessages: async (groupId: string): Promise<GroupMessage[]> => {
    try {
      const response = await api.get(`/api/groups/${groupId}/messages`);
      return response.data.messages || [];
    } catch (error: any) {
      console.error('Get group messages error:', error);
      throw new Error(error.response?.data?.error || 'Failed to fetch messages');
    }
  },

  // Send group message
  sendGroupMessage: async (
    groupId: string,
    content: string,
    messageType: string = 'text'
  ): Promise<GroupMessage> => {
    try {
      const response = await api.post(`/api/groups/${groupId}/messages`, {
        content,
        message_type: messageType,
      });
      return response.data.message;
    } catch (error: any) {
      console.error('Send group message error:', error);
      throw new Error(error.response?.data?.error || 'Failed to send message');
    }
  },
};