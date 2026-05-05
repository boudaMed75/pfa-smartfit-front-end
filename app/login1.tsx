import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import * as AuthSession from 'expo-auth-session';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useAuth } from '@/context/auth';
import { authService } from '@/api-service/auth/authService';
import { useTheme } from '@/context/theme';
import { Fonts } from '@/constants/theme';

WebBrowser.maybeCompleteAuthSession();

export default function Login1Screen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const router = useRouter();
  const { signIn } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const redirectUri = AuthSession.makeRedirectUri();
  
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: '828721106306-r49pf7m619uvo6po36huss6ggfrh4tc2.apps.googleusercontent.com',
    clientId: '828721106306-r49pf7m619uvo6po36huss6ggfrh4tc2.apps.googleusercontent.com',
    redirectUri,
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      if (authentication?.accessToken) {
        fetchUserInfo(authentication.accessToken);
        // Forcer la redirection vers l'espace sportif
        router.replace('/(tabs)');
      }
    }
  }, [response]);

  const fetchUserInfo = async (token: string) => {
    try {
      const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const user = await res.json();
      signIn({
        id: user.id,
        name: user.name,
        email: user.email,
        role: null,
      });
    } catch (error) {
      console.error('Error fetching Google user data:', error);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authService.login({ email, password });
      
      signIn({
        id: response.userId,
        name: response.nom,
        email: response.email,
        role: response.type,
        accessToken: response.accessToken,
      });

      // Redirection explicite selon le rôle
      if (response.type === 'ADMINISTRATEUR' || response.type === 'COACH') {
        router.replace('/(coach-tabs)');
      } else {
        router.replace('/(tabs)');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.message || 'Email ou mot de passe incorrect.';
      Alert.alert('Erreur de connexion', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
            </TouchableOpacity>
          </Animated.View>

          <View style={styles.container}>
            <Animated.Text entering={FadeInDown.delay(200).duration(400)} style={styles.title}>
              Log in to your Lyfta account
            </Animated.Text>

            {/* Email Input */}
            <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor={colors.textMuted}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </Animated.View>

            {/* Password Input */}
            <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={colors.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                <MaterialCommunityIcons
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={22}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            </Animated.View>

            {/* Login Button */}
            <Animated.View entering={FadeInDown.delay(500).duration(400)}>
              <TouchableOpacity 
                style={[styles.loginButton, isLoading && { opacity: 0.7 }]} 
                onPress={handleLogin}
                disabled={isLoading}
              >
                <Text style={styles.loginButtonText}>
                  {isLoading ? 'Logging in...' : 'Log In'}
                </Text>
              </TouchableOpacity>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(600).duration(400)}>
              <TouchableOpacity style={styles.forgotPassword}>
                <Text style={styles.forgotPasswordText}>Forgot password?</Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Divider */}
            <Animated.View entering={FadeInDown.delay(700).duration(400)} style={styles.dividerRow}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.divider} />
            </Animated.View>

            {/* Google Auth */}
            <Animated.View entering={FadeInDown.delay(800).duration(400)}>
              <TouchableOpacity 
                style={styles.googleButton} 
                disabled={!request}
                onPress={() => promptAsync()}
              >
                <Image 
                  source={{ uri: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Google_%22G%22_logo.svg/120px-Google_%22G%22_logo.svg.png' }} 
                  style={styles.googleIcon} 
                />
                <Text style={styles.googleButtonText}>Continue with Google</Text>
                <View style={{ width: 24 }} />
              </TouchableOpacity>
            </Animated.View>

            {/* Footer */}
            <Animated.View entering={FadeInDown.delay(900).duration(400)} style={styles.footer}>
              <Text style={styles.footerText}>Pas encore de compte ? </Text>
              <TouchableOpacity onPress={() => router.push('/signup')}>
                <Text style={styles.footerLink}>Inscription</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function makeStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      flexGrow: 1,
    },
    header: {
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 20,
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
    },
    container: {
      flex: 1,
      paddingHorizontal: 20,
    },
    title: {
      fontSize: 24,
      fontFamily: Fonts.bold,
      color: colors.text,
      marginBottom: 30,
    },
    inputWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.backgroundSecondary || '#0A0A0A',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 16,
      height: 56,
      marginBottom: 16,
    },
    input: {
      flex: 1,
      color: colors.text,
      fontSize: 16,
      fontFamily: Fonts.regular,
    },
    eyeIcon: {
      padding: 4,
    },
    loginButton: {
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 8,
      marginBottom: 24,
    },
    loginButtonText: {
      color: colors.background,
      fontSize: 16,
      fontFamily: Fonts.bold,
    },
    forgotPassword: {
      alignItems: 'center',
      marginBottom: 40,
    },
    forgotPasswordText: {
      color: colors.textMuted,
      fontSize: 14,
      fontFamily: Fonts.regular,
    },
    dividerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 40,
    },
    divider: {
      flex: 1,
      height: 1,
      backgroundColor: colors.text,
      opacity: 0.2, // Subtle line
    },
    dividerText: {
      color: colors.text,
      marginHorizontal: 16,
      fontSize: 14,
      fontFamily: Fonts.regular,
    },
    googleButton: {
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.text, // usually white button
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
    },
    googleIcon: {
      width: 20,
      height: 20,
    },
    googleButtonText: {
      color: colors.background, // usually black text
      fontSize: 16,
      fontFamily: Fonts.bold,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 40,
      marginBottom: 20,
    },
    footerText: {
      color: colors.textMuted,
      fontSize: 14,
      fontFamily: Fonts.regular,
    },
    footerLink: {
      color: colors.primary,
      fontSize: 14,
      fontFamily: Fonts.bold,
    },
  });
}
