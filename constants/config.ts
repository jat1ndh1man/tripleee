import { Platform } from 'react-native';

// For development - use your computer's local IP address
// Find it by running: ipconfig (Windows) or ifconfig (Mac/Linux)
const getApiUrl = () => {
  if (__DEV__) {
    // Replace with your computer's local IP address
    // Example: return 'http://192.168.1.100:3000'
    return Platform.select({
      ios: 'http://localhost:3000',
      android: 'http://10.0.2.2:3003', // Android emulator localhost
      default: 'http://localhost:3003'
    });
  }
  // Production API URL
  return process.env.EXPO_PUBLIC_API_URL || 'https://your-production-api.com';
};

export const API_URL = getApiUrl();
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'your-supabase-url';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key';

// API Endpoints
export const API_ENDPOINTS = {
  PROFILE: '/api/user/profile',
  MATCHES: '/api/matches',
  DISCOVER: '/api/discover',
  SWIPE: '/api/swipe',
  CHAT: (userId: string) => `/api/chat/${userId}`,
  MESSAGES: (userId: string) => `/api/chat/${userId}/messages`,
  STATS: '/api/dashboard/stats',
  GROUPS: '/api/groups',
  GROUP_DETAIL: (groupId: string) => `/api/groups/${groupId}`,
  GROUP_JOIN: (groupId: string) => `/api/groups/${groupId}/join`,
  GROUP_LEAVE: (groupId: string) => `/api/groups/${groupId}/leave`,
  GROUP_MESSAGES: (groupId: string) => `/api/groups/${groupId}/messages`,
};