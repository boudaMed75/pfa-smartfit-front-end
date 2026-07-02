import { globalStyles } from '@/constants/globalStyles';
import { Colors, Fonts } from '@/constants/theme';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { setCustomApiUrl, dynamicApiUrl } from '@/api-service/networkConfig';
import * as Updates from 'expo-updates';
import { changeLanguage } from '@/i18n';
import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@fitsphere_language';

const LANGUAGES = [
  { code: 'en', label: 'English', emoji: '🇬🇧' },
  { code: 'fr', label: 'Français', emoji: '🇫🇷' },
  { code: 'ar', label: 'العربية', emoji: '🇸🇦' },
  { code: 'es', label: 'Español', emoji: '🇪🇸' },
  { code: 'de', label: 'Deutsch', emoji: '🇩🇪' },
];

const { width, height } = Dimensions.get('window');

const IMAGES = [
  'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1526506190301-3ddf28a7e0ad?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1605296867304-46d5465a13f1?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=300&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=300&auto=format&fit=crop',
];

const COLUMNS = [
  [
    { uri: IMAGES[0], height: 120 },
    { uri: IMAGES[1], height: 180 },
    { uri: IMAGES[2], height: 150 },
  ],
  [
    { uri: IMAGES[3], height: 80 },
    { uri: IMAGES[4], height: 160 },
    { uri: IMAGES[5], height: 180 },
  ],
  [
    { uri: IMAGES[6], height: 160 },
    { uri: IMAGES[7], height: 140 },
    { uri: IMAGES[0], height: 130 },
  ],
  [
    { uri: IMAGES[2], height: 110 },
    { uri: IMAGES[3], height: 150 },
    { uri: IMAGES[4], height: 160 },
  ],
];

export default function WelcomeScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();

  // Developer settings state
  const [devSettingsVisible, setDevSettingsVisible] = useState(false);
  const [customApiInput, setCustomApiInput] = useState(dynamicApiUrl || '');

  // Language picker state
  const [langPickerVisible, setLangPickerVisible] = useState(false);

  const currentLang = LANGUAGES.find(l => l.code === i18n.language) || LANGUAGES[0];

  useEffect(() => {
    const setDeviceLang = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (!saved) {
          const deviceLang = getLocales()[0]?.languageCode || 'en';
          const supported = LANGUAGES.map(l => l.code);
          if (supported.includes(deviceLang)) {
            await changeLanguage(deviceLang);
          }
        }
      } catch {}
    };
    setDeviceLang();
  }, []);

  // ── Animated values (all native driver) ──
  const langAnim    = useRef(new Animated.Value(0)).current;
  const col0Anim    = useRef(new Animated.Value(0)).current;
  const col1Anim    = useRef(new Animated.Value(0)).current;
  const col2Anim    = useRef(new Animated.Value(0)).current;
  const col3Anim    = useRef(new Animated.Value(0)).current;
  const titleAnim   = useRef(new Animated.Value(0)).current;
  const btn1Anim    = useRef(new Animated.Value(0)).current;
  const btn2Anim    = useRef(new Animated.Value(0)).current;
  const btn3Anim    = useRef(new Animated.Value(0)).current;

  // Slow floating loop for the glow orb (very lightweight)
  const glowAnim    = useRef(new Animated.Value(0)).current;

  const colAnims = [col0Anim, col1Anim, col2Anim, col3Anim];

  useEffect(() => {
    // Smooth easing — no springs on mobile to avoid jank
    const ease = Easing.out(Easing.cubic);

    Animated.sequence([
      // 1. Language button fades in quickly
      Animated.timing(langAnim, {
        toValue: 1,
        duration: 350,
        easing: ease,
        useNativeDriver: true,
      }),
      // 2. Columns slide up staggered
      Animated.stagger(80, colAnims.map(anim =>
        Animated.timing(anim, {
          toValue: 1,
          duration: 500,
          easing: ease,
          useNativeDriver: true,
        })
      )),
      // 3. Title
      Animated.timing(titleAnim, {
        toValue: 1,
        duration: 450,
        easing: ease,
        useNativeDriver: true,
      }),
      // 4. Buttons staggered
      Animated.stagger(100, [btn1Anim, btn2Anim, btn3Anim].map(anim =>
        Animated.timing(anim, {
          toValue: 1,
          duration: 380,
          easing: ease,
          useNativeDriver: true,
        })
      )),
    ]).start();

    // Subtle infinite glow pulse (very gentle, no spring)
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Helper — build transform for columns (slide up + fade)
  const colStyle = (anim: Animated.Value) => ({
    opacity: anim,
    transform: [{
      translateY: anim.interpolate({
        inputRange: [0, 1],
        outputRange: [40, 0],
      }),
    }],
  });

  // Helper — slide up + fade for text / buttons
  const slideUpStyle = (anim: Animated.Value, distance = 30) => ({
    opacity: anim,
    transform: [{
      translateY: anim.interpolate({
        inputRange: [0, 1],
        outputRange: [distance, 0],
      }),
    }],
  });

  // Helper — scale + fade for buttons (no spring, smooth)
  const scaleInStyle = (anim: Animated.Value) => ({
    opacity: anim,
    transform: [{
      scale: anim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.92, 1],
      }),
    }],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.04, 0.14],
  });

  const handleSaveDevSettings = async () => {
    try {
      const urlToSave = customApiInput.trim() === '' ? null : customApiInput.trim();
      await setCustomApiUrl(urlToSave);
      setDevSettingsVisible(false);
      Alert.alert('Success', 'IP address saved. The app will now reload.', [
        {
          text: 'OK',
          onPress: async () => {
            try {
              await Updates.reloadAsync();
            } catch (e) {
              Alert.alert('Reload Failed', 'Please manually restart the app.');
            }
          }
        }
      ]);
    } catch (e) {
      Alert.alert('Error', 'Failed to save setting.');
    }
  };

  return (
    <TouchableWithoutFeedback onLongPress={() => setDevSettingsVisible(true)} delayLongPress={3000}>
      <View style={globalStyles.root}>

      {/* ── Background ── */}
      <View style={styles.backgroundContainer}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
        <View style={[styles.circle, styles.circle3]} />
        {/* Animated glow orb */}
        <Animated.View style={[styles.glowOrb, { opacity: glowOpacity }]} />
      </View>

      {/* ── Language Button ── */}
      <SafeAreaView edges={['top']} style={styles.floatingTopRight}>
        <Animated.View style={{ opacity: langAnim }}>
          <TouchableOpacity style={styles.langButton} activeOpacity={0.75} onPress={() => setLangPickerVisible(true)}>
            <Text style={styles.langEmoji}>{currentLang.emoji}</Text>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>

      {/* ── Mosaic Grid ── */}
      <View style={styles.gridContainer}>
        {COLUMNS.map((column, colIndex) => (
          <Animated.View
            key={colIndex}
            style={[styles.column, colStyle(colAnims[colIndex])]}
          >
            {column.map((img, imgIndex) => (
              <Image
                key={`${colIndex}-${imgIndex}`}
                source={{ uri: img.uri }}
                style={[styles.image, { height: img.height }]}
                contentFit="cover"
                transition={200}
              />
            ))}
          </Animated.View>
        ))}

        {/* Bottom gradient fade */}
        <LinearGradient
          colors={['transparent', '#000000']}
          style={[styles.bottomFade, { pointerEvents: 'none' } as any]}
        />
      </View>

      {/* ── Bottom Section ── */}
      <SafeAreaView edges={['bottom']} style={styles.bottomSection}>

        {/* Title */}
        <Animated.View style={[styles.textContent, slideUpStyle(titleAnim, 24)]}>
          <Text style={styles.tagline}>
            {t('welcome.tagline')}
          </Text>
          <Text style={styles.subtitle}>{t('welcome.subtitle')}</Text>
        </Animated.View>

        {/* Buttons */}
        <View style={globalStyles.actionContainer}>
          <Animated.View style={scaleInStyle(btn1Anim)}>
            <TouchableOpacity
              onPress={() => router.push('/onboarding/gender')}
              style={styles.primaryButton}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#00FF88', '#00CC6A']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryButtonGradient}
              >
                <Text style={styles.primaryButtonText}>{t('welcome.getStarted')}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View style={slideUpStyle(btn2Anim, 16)}>
            <TouchableOpacity
              onPress={() => router.push('/auth/login1')}
              style={styles.secondaryButton}
              activeOpacity={0.7}
            >
              <Text style={styles.secondaryButtonText}>{t('welcome.hasAccount')}</Text>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View style={slideUpStyle(btn3Anim, 16)}>
            <TouchableOpacity
              onPress={() => router.push('/auth/become-coach')}
              style={styles.coachButton}
              activeOpacity={0.75}
            >
              <Text style={styles.coachButtonText}>{t('welcome.becomeCoach')}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </SafeAreaView>

      {/* ── Developer Settings Modal ── */}
      <Modal visible={devSettingsVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t('welcome.devSettings')}</Text>
            <Text style={styles.modalSubtitle}>{t('welcome.devSubtitle')}</Text>
            
            <TextInput
              style={styles.modalInput}
              value={customApiInput}
              onChangeText={setCustomApiInput}
              placeholder={t('welcome.devPlaceholder')}
              placeholderTextColor="#666"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelButton} onPress={() => setDevSettingsVisible(false)}>
                <Text style={styles.modalCancelText}>{t('welcome.devCancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSaveButton} onPress={handleSaveDevSettings}>
                <Text style={styles.modalSaveText}>{t('welcome.devSave')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Language Picker Modal ── */}
      <Modal visible={langPickerVisible} transparent animationType="fade" onRequestClose={() => setLangPickerVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setLangPickerVisible(false)}>
          <View style={styles.langOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.langModal}>
                <Text style={styles.langModalTitle}>{t('languages.changeLanguage')}</Text>
                {LANGUAGES.map(lang => (
                  <TouchableOpacity
                    key={lang.code}
                    style={[styles.langOption, i18n.language === lang.code && styles.langOptionActive]}
                    onPress={async () => {
                      await changeLanguage(lang.code);
                      setLangPickerVisible(false);
                    }}
                  >
                    <Text style={styles.langOptionEmoji}>{lang.emoji}</Text>
                    <Text style={[styles.langOptionText, i18n.language === lang.code && styles.langOptionTextActive]}>
                      {lang.label}
                    </Text>
                    {i18n.language === lang.code && <Text style={styles.langCheck}>✓</Text>}
                  </TouchableOpacity>
                ))}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

    </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  // ── Background ──
  backgroundContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
    backgroundColor: Colors.dark.background,
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
  },
  circle1: {
    width: 320,
    height: 320,
    top: -140,
    right: -110,
    borderWidth: 1.5,
    borderColor: '#00ff8820',
  },
  circle2: {
    width: 200,
    height: 200,
    bottom: 140,
    left: -70,
    borderWidth: 1,
    borderColor: '#00ff8815',
  },
  circle3: {
    width: 120,
    height: 120,
    bottom: 40,
    right: 30,
    borderWidth: 1,
    borderColor: '#00ff8810',
  },
  glowOrb: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#00ff88',
    top: height * 0.1,
    right: -100,
  },

  // ── Lang button ──
  floatingTopRight: {
    position: 'absolute',
    top: 10,
    right: 20,
    zIndex: 10,
  },
  langButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  langEmoji: {
    fontSize: 18,
  },

  // ── Grid ──
  gridContainer: {
    height: height * 0.55,
    flexDirection: 'row',
    paddingHorizontal: 5,
    gap: 8,
    overflow: 'hidden',
    position: 'relative',
    marginTop: Platform.OS === 'ios' ? 0 : -10,
  },
  column: {
    flex: 1,
    gap: 8,
    paddingTop: 10,
  },
  image: {
    width: '100%',
    borderRadius: 10,
    backgroundColor: '#111111',
  },
  bottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },

  // ── Bottom ──
  bottomSection: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingBottom: Platform.OS === 'ios' ? 10 : 24,
  },
  textContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  tagline: {
    color: '#FFFFFF',
    fontSize: 40,
    fontFamily: Fonts.bold,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 50,
  },
  taglineAccent: {
    color: Colors.dark.primary,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 14,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    marginTop: 4,
  },

  // ── Buttons ──
  primaryButton: {
    width: '100%',
    borderRadius: 30,
    overflow: 'hidden',
    // Subtle shadow for depth
    shadowColor: Colors.dark.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  primaryButtonGradient: {
    width: '100%',
    paddingVertical: 18,
    alignItems: 'center',
    borderRadius: 30,
  },
  primaryButtonText: {
    color: '#000000',
    fontSize: 16,
    fontFamily: Fonts.bold,
    letterSpacing: 1.5,
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 10,
    width: '100%',
  },
  secondaryButtonText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    fontFamily: Fonts.regular,
  },
  coachButton: {
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: Colors.dark.primary + '80',
    width: '100%',
    backgroundColor: Colors.dark.primary + '0D',
  },
  coachButtonText: {
    color: Colors.dark.primary,
    fontSize: 14,
    fontFamily: Fonts.bold,
    letterSpacing: 0.5,
  },
  
  // ── Developer Modal ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1C1C1E',
    width: '100%',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  modalTitle: {
    color: '#FFF',
    fontSize: 20,
    fontFamily: Fonts.bold,
    marginBottom: 4,
  },
  modalSubtitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    fontFamily: Fonts.regular,
    marginBottom: 20,
  },
  modalInput: {
    backgroundColor: '#000',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
    color: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: Fonts.regular,
    marginBottom: 24,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalCancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  modalCancelText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    fontFamily: Fonts.medium,
  },
  modalSaveButton: {
    backgroundColor: Colors.dark.primary,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  modalSaveText: {
    color: '#000',
    fontSize: 16,
    fontFamily: Fonts.bold,
  },

  // ── Language Picker ──
  langOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  langModal: {
    backgroundColor: '#1C1C1E',
    width: '100%',
    maxWidth: 320,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  langModalTitle: {
    color: '#FFF',
    fontSize: 18,
    fontFamily: Fonts.bold,
    marginBottom: 20,
    textAlign: 'center',
  },
  langOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 6,
  },
  langOptionActive: {
    backgroundColor: 'rgba(0,255,136,0.1)',
  },
  langOptionEmoji: {
    fontSize: 22,
    marginRight: 14,
  },
  langOptionText: {
    flex: 1,
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    fontFamily: Fonts.medium,
  },
  langOptionTextActive: {
    color: '#00FF88',
  },
  langCheck: {
    color: '#00FF88',
    fontSize: 18,
    fontFamily: Fonts.bold,
  },
});
