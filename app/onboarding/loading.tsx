import { globalStyles } from '@/constants/globalStyles';
import { Fonts } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme';
import { authService } from '@/api-service/auth/authService';
import { onboardingStore } from '@/store/onboardingStore';
import { OnboardingRegisterRequestDTO } from '@/models/auth';

export default function LoadingScreen() {
    const { colors } = useTheme();
    const styles = makeStyles(colors);
    const router = useRouter();
    const { t } = useTranslation();
    const { signIn } = useAuth();
    const [step, setStep] = useState<'personalizing' | 'ready' | 'error'>('personalizing');
    const [authData, setAuthData] = useState<any>(null);
    const [errorMessage, setErrorMessage] = useState<string>('');

    useEffect(() => {
        const registerUser = async () => {
            try {
                // Wait a bit to show the animation (UX)
                await new Promise(resolve => setTimeout(resolve, 1500));
                
                const data = onboardingStore.get();
                // Map the store data strictly to the DTO if needed
                const request: OnboardingRegisterRequestDTO = data as unknown as OnboardingRegisterRequestDTO;
                
                const response = await authService.registerOnboarding(request);
                setAuthData(response);
                setStep('ready');
            } catch (error: any) {
                console.error("Registration error:", error.serverMessage || error.message);
                setErrorMessage(error.serverMessage || t('onboarding.loading.error'));
                setStep('error');
            }
        };

        registerUser();
    }, []);

    const handleContinue = async () => {
        if (authData) {
            const user = {
                id: authData.userId,
                name: authData.nom,
                email: authData.email,
                role: authData.type === 'COACH' ? 'coach' : 'user',
                accessToken: authData.accessToken,
            };
            await signIn(user);
        } else {
            // Fallback for demo mode if necessary
            const demoUser = {
                id: 'demo123',
                name: 'Demo User',
                email: 'demo@example.com',
                role: 'user', 
                accessToken: 'fake-token'
            };
            await signIn(demoUser);
        }
        const selectedRole = await AsyncStorage.getItem('selectedRole');
        router.replace(selectedRole === 'coach' || authData?.type === 'COACH' ? '/(coach)' : '/(tabs)');
    };

    const handleRetry = () => {
        setStep('personalizing');
        router.replace('/onboarding/loading');
    };

    return (
        <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
            <Animated.View
                key={step}
                entering={FadeIn}
                exiting={FadeOut}
                style={styles.container}
            >
                {step === 'personalizing' ? (
                    <>
                        <ActivityIndicator size="large" color={colors.primary} style={styles.spinner} />
                        <Animated.Text style={styles.title} entering={FadeInDown.delay(200).springify()}>
                            {t('onboarding.loading.personalizing')}
                        </Animated.Text>
                        <Animated.View style={styles.reviewContainer} entering={FadeInDown.delay(400).springify()}>
                            <Text style={styles.reviewText}>
                                {t('onboarding.loading.review1')}
                            </Text>
                            <View style={styles.ratingRow}>
                                <Text style={styles.stars}>{t('onboarding.loading.stars1')}</Text>
                                <Text style={styles.ratingValue}>{t('onboarding.loading.rating1')}</Text>
                            </View>
                            <Text style={styles.ratingCount}>{t('onboarding.loading.count1')}</Text>
                        </Animated.View>
                    </>
                ) : step === 'error' ? (
                    <>
                        <Animated.Text style={[styles.title, { color: '#ef4444' }]} entering={FadeInDown.delay(200).springify()}>
                            {t('onboarding.loading.failed')}
                        </Animated.Text>
                        <Animated.Text style={styles.reviewText} entering={FadeInDown.delay(400).springify()}>
                            {errorMessage}
                        </Animated.Text>
                        <Animated.View entering={FadeInDown.delay(600).springify()} style={{ width: '100%', alignItems: 'center' }}>
                            <TouchableOpacity style={styles.continueButton} onPress={handleRetry}>
                                <Text style={styles.continueButtonText}>{t('onboarding.loading.retry')}</Text>
                            </TouchableOpacity>
                        </Animated.View>
                        <Animated.View entering={FadeInDown.delay(700).springify()} style={{ width: '100%', alignItems: 'center', marginTop: 15 }}>
                            <TouchableOpacity onPress={() => router.replace('/auth/signup')}>
                                <Text style={{ color: colors.primary, fontFamily: Fonts.bold }}>{t('onboarding.loading.backSignup')}</Text>
                            </TouchableOpacity>
                        </Animated.View>
                    </>
                ) : (
                    <>
                        <Animated.Text style={styles.title} entering={FadeInDown.delay(200).springify()}>
                            {t('onboarding.loading.success')}
                        </Animated.Text>
                        <Animated.Text style={styles.reviewText} entering={FadeInDown.delay(400).springify()}>
                                {t('onboarding.loading.review2')}
                        </Animated.Text>
                        <Animated.View style={styles.ratingRow} entering={FadeInDown.delay(500).springify()}>
                            <Text style={styles.stars}>{t('onboarding.loading.stars2')}</Text>
                            <Text style={styles.ratingValue}>{t('onboarding.loading.rating2')}</Text>
                        </Animated.View>
                        <Animated.Text style={styles.ratingCount} entering={FadeInDown.delay(600).springify()}>
                            {t('onboarding.loading.count2')}
                        </Animated.Text>

                        <Animated.View entering={FadeInDown.delay(800).springify()} style={{ width: '100%', alignItems: 'center' }}>
                            <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
                                <Text style={styles.continueButtonText}>{t('onboarding.loading.continue')}</Text>
                            </TouchableOpacity>
                        </Animated.View>
                    </>
                )}
            </Animated.View>
        </SafeAreaView>
    );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    spinner: {
        marginBottom: 30,
    },
    title: {
        fontSize: 28,
        fontFamily: Fonts.bold,
        color: colors.text,
        textAlign: 'center',
        marginBottom: 24,
    },
    reviewContainer: {
        marginTop: 20,
        alignItems: 'center',
    },
    reviewText: {
        fontSize: 16,
        fontFamily: Fonts.regular,
        color: '#CCCCCC',
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 24,
        paddingHorizontal: 10,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    stars: {
        fontSize: 20,
        color: colors.primary,
    },
    ratingValue: {
        fontSize: 16,
        fontFamily: Fonts.bold,
        color: colors.text,
    },
    ratingCount: {
        fontSize: 14,
        fontFamily: Fonts.medium,
        color: colors.textMuted,
        marginBottom: 20,
    },
    continueButton: {
        marginTop: 40,
        backgroundColor: colors.primary,
        paddingVertical: 18,
        paddingHorizontal: 32,
        borderRadius: 30,
        width: '100%',
        alignItems: 'center',
    },
    continueButtonText: {
        color: colors.primaryText,
        fontSize: 16,
        fontFamily: Fonts.bold,
    },
});
