import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useAuth } from '@/context/auth';
import { dashboardService } from '@/api-service/dashboard/dashboardService';
import { UpdateProfileInfoDTO } from '@/models/dashboard';

const InputField = ({ label, value, onChangeText, style, colors, keyboardType = 'default' }: any) => {
  return (
    <View style={[{ 
      borderWidth: 1, 
      borderColor: colors.border, 
      borderRadius: 8, 
      paddingHorizontal: 12, 
      paddingTop: 12, 
      paddingBottom: 8,
      position: 'relative',
      marginBottom: 16,
    }, style]}>
      <Text style={{ 
        position: 'absolute', 
        top: -8, 
        left: 10, 
        backgroundColor: colors.background, 
        paddingHorizontal: 4, 
        fontSize: 12, 
        color: colors.textMuted,
        fontFamily: Fonts.medium
      }}>
        {label}
      </Text>
      <TextInput
        style={{ color: colors.text, fontSize: 16, fontFamily: Fonts.regular, padding: 0 }}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={colors.textMuted}
        keyboardType={keyboardType}
      />
    </View>
  );
};

export default function EditProfileScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  const styles = makeStyles(colors);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    birthdate: '',
    gender: 'Female',
    weight: '',
    bio: '',
    instagram: '',
    youtube: '',
    tiktok: '',
    website: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const profile = await dashboardService.getProfile();
      setForm({
        firstName: profile.prenom || profile.nom?.split(' ')[0] || user?.name?.split(' ')[0] || '',
        lastName: profile.nom || user?.name?.split(' ')[1] || '',
        birthdate: '', // Load from API if available
        gender: 'Female', // Load from API if available
        weight: profile.poids ? profile.poids.toString() : '',
        bio: profile.bio || '',
        instagram: profile.instagramUrl || '',
        youtube: profile.youtubeUrl || '',
        tiktok: profile.tiktokUrl || '',
        website: profile.websiteUrl || ''
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      Alert.alert('Error', 'Failed to load profile data.');
    } finally {
      setIsLoading(false);
    }
  };

  const updateForm = (key: string, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updateData: UpdateProfileInfoDTO = {
        firstName: form.firstName,
        lastName: form.lastName,
        bio: form.bio,
        instagram: form.instagram,
        youtube: form.youtube,
        tiktok: form.tiktok,
        website: form.website,
        poids: form.weight ? parseFloat(form.weight) : undefined,
        // Map any other fields as needed
      };

      await dashboardService.updateProfile(updateData);
      Alert.alert('Success', 'Profile updated successfully!');
      router.back();
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(form.firstName + ' ' + form.lastName || user?.name || 'User')}&background=333333&color=fff&size=150`;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} disabled={isSaving}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit profile</Text>
        <TouchableOpacity onPress={handleSave} style={styles.saveBtn} disabled={isSaving || isLoading}>
          {isSaving ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Text style={styles.saveBtnText}>Save</Text>
          )}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {isLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            
            {/* Avatar Section */}
            <View style={styles.avatarSection}>
              <Image 
                source={{ uri: avatarUrl }} 
                style={styles.avatar} 
                contentFit="cover" 
              />
              <Text style={styles.emailText}>{user?.email || 'user@example.com'}</Text>
            </View>

            {/* Form Fields */}
            <View style={styles.formRow}>
              <InputField 
                label="First name" 
                value={form.firstName} 
                onChangeText={(text: string) => updateForm('firstName', text)} 
                colors={colors} 
                style={{ flex: 1, marginRight: 8 }} 
              />
              <InputField 
                label="Last name" 
                value={form.lastName} 
                onChangeText={(text: string) => updateForm('lastName', text)} 
                colors={colors} 
                style={{ flex: 1, marginLeft: 8 }} 
              />
            </View>

            <InputField 
              label="Birthdate" 
              value={form.birthdate} 
              onChangeText={(text: string) => updateForm('birthdate', text)} 
              colors={colors} 
              placeholder="YYYY-MM-DD"
            />

            <View style={styles.formRow}>
              <InputField 
                label="Gender" 
                value={form.gender} 
                onChangeText={(text: string) => updateForm('gender', text)} 
                colors={colors} 
                style={{ flex: 1, marginRight: 8 }} 
              />
              <InputField 
                label="Weight (kg)" 
                value={form.weight} 
                onChangeText={(text: string) => updateForm('weight', text)} 
                colors={colors} 
                style={{ flex: 1, marginLeft: 8 }} 
                keyboardType="numeric"
              />
            </View>

            {/* Social Section */}
            <Text style={styles.sectionTitle}>Social</Text>

            <InputField 
              label="Bio" 
              value={form.bio} 
              onChangeText={(text: string) => updateForm('bio', text)} 
              colors={colors} 
            />
            <InputField 
              label="Instagram URL" 
              value={form.instagram} 
              onChangeText={(text: string) => updateForm('instagram', text)} 
              colors={colors} 
            />
            <InputField 
              label="Youtube URL" 
              value={form.youtube} 
              onChangeText={(text: string) => updateForm('youtube', text)} 
              colors={colors} 
            />
            <InputField 
              label="TikTok URL" 
              value={form.tiktok} 
              onChangeText={(text: string) => updateForm('tiktok', text)} 
              colors={colors} 
            />
            <InputField 
              label="Website URL" 
              value={form.website} 
              onChangeText={(text: string) => updateForm('website', text)} 
              colors={colors} 
            />

          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  iconBtn: { padding: 4 },
  headerTitle: {
    color: colors.text,
    fontSize: 18,
    fontFamily: Fonts.semiBold,
  },
  saveBtn: { padding: 4, minWidth: 44, alignItems: 'flex-end' },
  saveBtnText: {
    color: colors.primary,
    fontSize: 16,
    fontFamily: Fonts.semiBold,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: 'center',
    marginVertical: 30,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.backgroundSecondary,
    marginBottom: 16,
  },
  emailText: {
    color: colors.text,
    fontSize: 16,
    fontFamily: Fonts.medium,
  },
  formRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontFamily: Fonts.bold,
    marginTop: 20,
    marginBottom: 20,
  }
});
