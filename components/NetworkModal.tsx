import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { globalEventBus } from '@/utils/EventEmitter';
import { MotiView } from 'moti';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts } from '@/constants/theme';

export type NetworkModalType = 'OFFLINE' | 'SERVER_BUSY';

export default function NetworkModal() {
  const [visible, setVisible] = useState(false);
  const [modalType, setModalType] = useState<NetworkModalType>('OFFLINE');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const unsubscribe = globalEventBus.on('SHOW_NETWORK_MODAL', (data: { type: NetworkModalType, message: string }) => {
      setModalType(data.type);
      setMessage(data.message);
      setVisible(true);
    });

    return () => unsubscribe();
  }, []);

  const close = () => setVisible(false);

  if (!visible) return null;

  const isOffline = modalType === 'OFFLINE';
  const title = isOffline ? 'Aucune Connexion' : 'Serveur Occupé';
  const iconName = isOffline ? 'wifi-outline' : 'server-outline';

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={close}>
      <BlurView intensity={30} tint="dark" style={styles.overlay}>
        <MotiView
          from={{ opacity: 0, scale: 0.9, translateY: 20 }}
          animate={{ opacity: 1, scale: 1, translateY: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 200 }}
          style={styles.modalContainer}
        >
          <View style={styles.iconContainer}>
            <Ionicons name={iconName} size={36} color={Colors.dark.primary} />
            <MotiView 
              from={{ opacity: 0.1, scale: 1 }}
              animate={{ opacity: 0.4, scale: 1.4 }}
              transition={{ loop: true, type: 'timing', duration: 1500 }}
              style={styles.iconGlow} 
            />
          </View>
          
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          
          <TouchableOpacity style={styles.button} onPress={close} activeOpacity={0.8}>
            <Text style={styles.buttonText}>Compris</Text>
          </TouchableOpacity>
        </MotiView>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(13, 19, 23, 0.7)',
  },
  modalContainer: {
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: 24,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    shadowColor: Colors.dark.primary,
    shadowOpacity: 0.15,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 136, 0.3)',
  },
  iconGlow: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.dark.primary,
    zIndex: -1,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    color: Colors.dark.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  button: {
    backgroundColor: Colors.dark.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
    shadowColor: Colors.dark.primary,
    shadowOpacity: 0.4,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 4 },
  },
  buttonText: {
    fontFamily: Fonts.semiBold,
    color: Colors.dark.background,
    fontSize: 16,
  },
});
