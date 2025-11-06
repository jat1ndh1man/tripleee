import api from '../api';
import { API_ENDPOINTS, API_URL } from '../../constants/config';
import { UserProfile } from '../types';

export const profileService = {
  // Get user profile
  getProfile: async (): Promise<UserProfile> => {
    try {
        console.log('Fetching profile from:', API_URL + API_ENDPOINTS.PROFILE);
      const response = await api.get(API_ENDPOINTS.PROFILE);
      return response.data.profile;
    } catch (error: any) {
      console.error('Get profile error:', error);
      throw new Error(error.response?.data?.error || 'Failed to fetch profile');
    }
  },

  // Update user profile
  updateProfile: async (profileData: Partial<UserProfile>): Promise<UserProfile> => {
    try {
      const response = await api.patch(API_ENDPOINTS.PROFILE, profileData);
      return response.data.profile;
    } catch (error: any) {
      console.error('Update profile error:', error);
      throw new Error(error.response?.data?.error || 'Failed to update profile');
    }
  },
};