import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function PromoScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [code, setCode] = useState('');

  const handleRedeem = () => {
    Alert.alert(t('profile.settings.promo'), code ? `Code "${code}" redeemed!` : 'Please enter a code');
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('profile.settings.promo')}</Text>
      </Animated.View>
      <View style={styles.content}>
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={[styles.iconWrap, { backgroundColor: '#F59E0B' + '15' }]}>
          <MaterialCommunityIcons name="tag-outline" size={48} color="#F59E0B" />
        </Animated.View>
        <Animated.Text entering={FadeInDown.delay(250).duration(400)} style={[styles.text, { color: colors.textMuted }]}>{t('profile.settings.promoDesc')}</Animated.Text>
        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={{ width: '100%' }}>
          <TextInput
            style={[styles.input, { backgroundColor: colors.backgroundSecondary, color: colors.text, borderColor: colors.border }]}
            placeholder={t('profile.settings.promoPlaceholder')}
            placeholderTextColor={colors.textMuted}
            value={code}
            onChangeText={setCode}
            autoCapitalize="characters"
          />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(350).duration(400)} style={{ width: '100%' }}>
          <TouchableOpacity style={[styles.redeemBtn, { backgroundColor: '#F59E0B' }]} onPress={handleRedeem}>
            <Text style={styles.redeemBtnText}>{t('profile.settings.promoBtn')}</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  backButton: { marginRight: 20, width: 40, height: 40, borderRadius: 12, backgroundColor: colors.backgroundSecondary, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: colors.text, fontSize: 22, fontFamily: Fonts.bold },
  content: { flex: 1, alignItems: 'center', padding: 40, gap: 20 },
  iconWrap: { width: 96, height: 96, borderRadius: 48, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 15, fontFamily: Fonts.regular, textAlign: 'center', lineHeight: 22 },
  input: { width: '100%', height: 50, borderRadius: 14, borderWidth: 1, paddingHorizontal: 16, fontFamily: Fonts.regular, fontSize: 18, textAlign: 'center', letterSpacing: 2 },
  redeemBtn: { width: '100%', paddingVertical: 16, borderRadius: 30, alignItems: 'center' },
  redeemBtnText: { color: '#FFFFFF', fontSize: 16, fontFamily: Fonts.bold },
});
