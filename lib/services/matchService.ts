
import api from '../api';
import { API_ENDPOINTS } from '../../constants/config';
import { Match } from '../types';

export const matchService = {
  // Get all matches
  getMatches: async (): Promise<Match[]> => {
    try {
      const response = await api.get(API_ENDPOINTS.MATCHES);
      return response.data.matches || [];
    } catch (error: any) {
      console.error('Get matches error:', error);
      throw new Error(error.response?.data?.error || 'Failed to fetch matches');
    }
  },

  // Get potential matches for discovery
  getDiscoverMatches: async (filters?: {
    sameHotel?: boolean;
    maxDistance?: number;
  }): Promise<any[]> => {
    try {
      const params = new URLSearchParams();
      if (filters?.sameHotel) params.append('sameHotel', 'true');
      if (filters?.maxDistance) params.append('maxDistance', filters.maxDistance.toString());

      const response = await api.get(`${API_ENDPOINTS.DISCOVER}?${params.toString()}`);
      return response.data.matches || [];
    } catch (error: any) {
      console.error('Get discover matches error:', error);
      throw new Error(error.response?.data?.error || 'Failed to fetch matches');
    }
  },

  // Swipe on a user
  swipeUser: async (swipedId: string, action: 'like' | 'pass'): Promise<{
    success: boolean;
    isMatch: boolean;
  }> => {
    try {
      const response = await api.post(API_ENDPOINTS.SWIPE, {
        swipedId,
        action,
      });
      return {
        success: response.data.success,
        isMatch: response.data.isMatch,
      };
    } catch (error: any) {
      console.error('Swipe error:', error);
      throw new Error(error.response?.data?.error || 'Failed to record swipe');
    }
  },
};