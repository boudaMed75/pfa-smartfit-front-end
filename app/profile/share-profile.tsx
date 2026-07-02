import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Share,
  Clipboard,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/context/theme';
import { useAuth } from '@/context/auth';

const { width } = Dimensions.get('window');

export default function ShareProfileScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  
  const userName = user?.name || 'Utilisateur';
  const profileLink = `https://fitsphere.app/profile/${userName.replace(/\s+/g, '').toLowerCase()}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(profileLink)}`;
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=333333&color=fff&size=150`;

  const handleCopyLink = () => {
    Clipboard.setString(profileLink);
    Alert.alert('Succès', 'Le lien a été copié dans le presse-papiers.');
  };

  const handleShareLink = async () => {
    try {
      await Share.share({
        message: `Rejoins-moi sur FitSphere ! ${profileLink}`,
      });
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="scan-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Card */}
        <View style={styles.card}>
          <View style={styles.avatarContainer}>
            <Image 
              source={{ uri: avatarUrl }} 
              style={styles.avatar} 
              contentFit="cover" 
            />
          </View>
          
          <Text style={styles.nameText}>{userName}</Text>
          
          <View style={styles.qrContainer}>
            <Image 
              source={{ uri: qrCodeUrl }} 
              style={styles.qrCode} 
              contentFit="contain" 
            />
          </View>
          
          <Text style={styles.brandText}>FITSPHERE</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity style={styles.actionBtn} onPress={handleCopyLink}>
            <Ionicons name="link-outline" size={24} color="#000" />
            <Text style={styles.actionBtnText}>Copy Link</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={handleShareLink}>
            <Ionicons name="share-outline" size={24} color="#000" />
            <Text style={styles.actionBtnText}>Share Link</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { 
    flex: 1, 
    backgroundColor: '#000000' 
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  iconBtn: { 
    padding: 8 
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  card: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    borderRadius: 24,
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 30,
    position: 'relative',
    marginBottom: 20,
  },
  avatarContainer: {
    position: 'absolute',
    top: -50,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#000000',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },
  nameText: {
    color: '#000000',
    fontSize: 22,
    fontFamily: Fonts.bold,
    marginBottom: 30,
  },
  qrContainer: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  qrCode: {
    width: '100%',
    height: '100%',
  },
  brandText: {
    color: '#000000',
    fontSize: 16,
    fontFamily: Fonts.bold,
    letterSpacing: 1,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 16,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionBtnText: {
    color: '#000000',
    fontSize: 14,
    fontFamily: Fonts.medium,
  }
});
