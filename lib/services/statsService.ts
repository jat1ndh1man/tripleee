import api from '../api';

export interface DashboardStats {
  matches: number;
  chats: number;
  groups: number;
  plans: number;
}

export const statsService = {
  // Get dashboard stats with proper error handling
  getDashboardStats: async (): Promise<DashboardStats> => {
    try {
      console.log('Fetching dashboard stats...');
      const response = await api.get('/api/stats');
      
      console.log('Stats response:', response.data);
      
      // Handle different response formats
      const stats = response.data.stats || response.data;
      
      return {
        matches: stats.matches || 0,
        chats: stats.chats || 0,
        groups: stats.groups || 0,
        plans: stats.plans || 0,
      };
    } catch (error: any) {
      console.error('Get dashboard stats error:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      
      // Return default stats on error instead of throwing
      return {
        matches: 0,
        chats: 0,
        groups: 0,
        plans: 0,
      };
    }
  },
};