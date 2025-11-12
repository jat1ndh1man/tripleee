import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

export default function TabLayout() {
  const handleTabPress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#1db584',
        tabBarInactiveTintColor: '#6b7280',
        tabBarStyle: {
          position: 'absolute',
          bottom: 20,
          left: 20,
          right: 20,
          elevation: 0,
          backgroundColor: 'transparent',
          borderRadius: 24,
          height: 85,
          paddingBottom: 12,
          paddingTop: 8,
          borderTopWidth: 0,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 10,
          },
          shadowOpacity: 0.15,
          shadowRadius: 25,
          overflow: 'hidden',
        },
        tabBarBackground: () => (
          <BlurView
            intensity={480}
            tint="light"
            style={{
              ...StyleSheet.absoluteFillObject,
              backgroundColor: 'rgba(255, 255, 255, 0.45)',
              borderRadius: 24,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: 'rgba(157, 148, 148, 0.3)',
            }}
          />
        ),
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 10,
          letterSpacing: 0.3,
        },
        tabBarItemStyle: {
          paddingVertical: 8,
        },
        tabBarButton: (props) => (
          <TouchableOpacity
            {...props}
            onPress={(e) => {
              handleTabPress();
              props.onPress?.(e);
            }}
            activeOpacity={0.7}
          />
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.iconContainer}>
              {focused && (
                <LinearGradient
                  colors={['#1db584', '#16a085']}
                  style={styles.activeBackground}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Ionicons
                name={focused ? 'home' : 'home-outline'}
                size={focused ? 26 : 24}
                color={focused ? '#fff' : color}
                style={styles.icon}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.iconContainer}>
              {focused && (
                <LinearGradient
                  colors={['#1db584', '#16a085']}
                  style={styles.activeBackground}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Ionicons
                name={focused ? 'compass' : 'compass-outline'}
                size={focused ? 26 : 24}
                color={focused ? '#fff' : color}
                style={styles.icon}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="groups"
        options={{
          title: 'Groups',
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.iconContainer}>
              {focused && (
                <LinearGradient
                  colors={['#1db584', '#16a085']}
                  style={styles.activeBackground}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Ionicons
                name={focused ? 'people' : 'people-outline'}
                size={focused ? 26 : 24}
                color={focused ? '#fff' : color}
                style={styles.icon}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          title: 'Matches',
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.iconContainer}>
              {focused && (
                <LinearGradient
                  colors={['#1db584', '#16a085']}
                  style={styles.activeBackground}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Ionicons
                name={focused ? 'heart' : 'heart-outline'}
                size={focused ? 26 : 24}
                color={focused ? '#fff' : color}
                style={styles.icon}
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.iconContainer}>
              {focused && (
                <LinearGradient
                  colors={['#1db584', '#16a085']}
                  style={styles.activeBackground}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Ionicons
                name={focused ? 'person' : 'person-outline'}
                size={focused ? 26 : 24}
                color={focused ? '#fff' : color}
                style={styles.icon}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 52,
    height: 52,
  },
  activeBackground: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  icon: {
    zIndex: 1,
  },
});