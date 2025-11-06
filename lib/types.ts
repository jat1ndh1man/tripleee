export interface User {
  id: string;
  name: string;
  age: number;
  bio: string;
  photos: string[];
  interests: string[];
  travelStyle: string[];
  currentTrip: {
    destination: string;
    hotel: string;
    startDate: string;
    endDate: string;
  } | null;
  isVerified: boolean;
  compatibilityScore?: number;
  overlapDays?: number;
  sameHotel?: boolean;
  commonInterests?: string[];
}

export interface Match {
  id: string;
  user: User;
  matchedAt: string;
  lastMessage?: {
    content: string;
    timestamp: string;
    isRead: boolean;
  };
  status: 'new' | 'chatting' | 'planning';
  unreadCount: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  message_type: string;
  is_read: boolean;
  created_at: string;
  sender: {
    id: string;
    full_name: string;
    profile_photos: string[];
  };
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  bio: string | null;
  interests: string[];
  travel_styles: string[];
  languages_spoken: string[];
  profile_photos: string[];
  date_of_birth: string | null;
  age: number | null;
  gender: string | null;
  home_city: string | null;
  occupation: string | null;
  is_verified: boolean;
  created_at: string;
  total_matches: number;
  total_bookings: number;
  current_trip: {
    destination: string;
    hotel: string;
    check_in: string;
    check_out: string;
  } | null;
}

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