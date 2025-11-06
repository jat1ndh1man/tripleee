import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../components/ui/Button';

export default function LandingPage() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logo}>
          <Ionicons name="map" size={28} color="#fff" />
        </View>
        <Text style={styles.logoText}>TravelBuddy</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.signInText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Hero Section */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>
          Find Your Perfect{'\n'}
          <Text style={styles.heroHighlight}>Travel Companion</Text>
        </Text>
        <Text style={styles.heroSubtitle}>
          Connect with fellow travelers staying in the same hotels or exploring the same
          cities. Make friends, share adventures, and create unforgettable memories together.
        </Text>
        <View style={styles.heroActions}>
          <Button onPress={() => router.push('/(auth)/signup')} style={styles.primaryButton}>
            Start Matching
          </Button>
          <Button
            onPress={() => router.push('/(tabs)/discover')}
            variant="outline"
            style={styles.secondaryButton}
          >
            Explore Features
          </Button>
        </View>
      </View>

      {/* Features */}
      <View style={styles.features}>
        <FeatureCard
          icon="people"
          title="Smart Matching"
          description="Find travelers with similar interests staying in the same hotels or visiting the same cities"
          color="#10b981"
        />
        <FeatureCard
          icon="chatbubbles"
          title="Instant Messaging"
          description="Connect with matches through secure 1:1 chats and join hotel or city-based group conversations"
          color="#3b82f6"
        />
        <FeatureCard
          icon="calendar"
          title="Trip Planning"
          description="Collaborate on itineraries, share expenses, and discover local experiences together"
          color="#10b981"
        />
        <FeatureCard
          icon="shield-checkmark"
          title="Safety First"
          description="Verified profiles, safety check-ins, and privacy controls ensure you travel with confidence"
          color="#3b82f6"
        />
      </View>

      {/* CTA */}
      <View style={styles.cta}>
        <Text style={styles.ctaTitle}>Ready to Find Your Travel Tribe?</Text>
        <Text style={styles.ctaText}>
          Join thousands of travelers who have found their perfect companions and created
          amazing memories together.
        </Text>
        <Button onPress={() => router.push('/(auth)/signup')} style={styles.ctaButton}>
          Start Your Journey Today
        </Button>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerLogo}>
          <Ionicons name="map" size={20} color="#10b981" />
          <Text style={styles.footerLogoText}>TravelBuddy</Text>
        </View>
        <View style={styles.footerLinks}>
          <TouchableOpacity>
            <Text style={styles.footerLink}>Privacy</Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <Text style={styles.footerLink}>Terms</Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <Text style={styles.footerLink}>Support</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  color,
}: {
  icon: any;
  title: string;
  description: string;
  color: string;
}) {
  return (
    <View style={styles.featureCard}>
      <View style={[styles.featureIcon, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon} size={28} color={color} />
      </View>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDescription}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0fdf4',
  },
  content: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  logo: {
    width: 40,
    height: 40,
    backgroundColor: '#10b981',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
  },
  signInText: {
    fontSize: 16,
    color: '#10b981',
    fontWeight: '600',
  },
  hero: {
    padding: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 16,
  },
  heroHighlight: {
    color: '#10b981',
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  heroActions: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    width: '100%',
  },
  secondaryButton: {
    width: '100%',
  },
  features: {
    padding: 20,
    paddingTop: 40,
  },
  featureCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  cta: {
    backgroundColor: '#d1fae5',
    padding: 32,
    margin: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 12,
  },
  ctaText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  ctaButton: {
    width: '100%',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  footerLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  footerLogoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 8,
  },
  footerLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  footerLink: {
    fontSize: 14,
    color: '#6b7280',
  },
});