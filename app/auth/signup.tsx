import { useRouter } from 'expo-router';
import React, { useState } from 'react';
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
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { authService } from '@/api-service/auth/authService';
import { TypeUtilisateur } from '@/models/auth';

export default function SignupScreen() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [type, setType] = useState<TypeUtilisateur>(TypeUtilisateur.SPORTIF);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const router = useRouter();
  const { signIn } = useAuth();

  const handleSignup = async () => {
    if (!firstName || !lastName || !email || !password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authService.register({
        email,
        password,
        prenom: firstName,
        nom: lastName,
        type: type,
      });

      Alert.alert('Succès', 'Votre compte a été créé avec succès !', [
        {
          text: 'Se connecter',
          onPress: () => {
            signIn({
              id: response.userId,
              name: response.nom,
              email: response.email,
              role: response.type,
            });
          }
        }
      ]);
    } catch (error: any) {
      const errorMessage = error.serverMessage || 'L\'inscription a échoué. Veuillez vérifier vos informations.';
      Alert.alert('Erreur', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.dark.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          {/* Logo */}
          <View style={styles.logoWrap}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>F</Text>
            </View>
          </View>

          <Text style={styles.title}>Inscription</Text>

          {/* Role Selection */}
          <View style={styles.roleContainer}>
            <TouchableOpacity 
              style={[styles.roleBtn, type === TypeUtilisateur.SPORTIF && styles.roleBtnActive]}
              onPress={() => setType(TypeUtilisateur.SPORTIF)}
            >
              <Text style={[styles.roleBtnText, type === TypeUtilisateur.SPORTIF && styles.roleBtnTextActive]}>Sportif</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.roleBtn, type === TypeUtilisateur.COACH && styles.roleBtnActive]}
              onPress={() => setType(TypeUtilisateur.COACH)}
            >
              <Text style={[styles.roleBtnText, type === TypeUtilisateur.COACH && styles.roleBtnTextActive]}>Coach</Text>
            </TouchableOpacity>
          </View>

          {/* First Name */}
          <View style={styles.inputWrap}>
            <MaterialCommunityIcons name="account-outline" size={20} color={Colors.dark.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Prénom"
              placeholderTextColor={Colors.dark.textSecondary}
              value={firstName}
              onChangeText={setFirstName}
            />
          </View>

          {/* Last Name */}
          <View style={styles.inputWrap}>
            <MaterialCommunityIcons name="account-outline" size={20} color={Colors.dark.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Nom"
              placeholderTextColor={Colors.dark.textSecondary}
              value={lastName}
              onChangeText={setLastName}
            />
          </View>

          {/* Email */}
          <View style={styles.inputWrap}>
            <MaterialCommunityIcons name="email-outline" size={20} color={Colors.dark.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Adresse e-mail"
              placeholderTextColor={Colors.dark.textSecondary}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          {/* Password */}
          <View style={styles.inputWrap}>
            <MaterialCommunityIcons name="lock-outline" size={20} color={Colors.dark.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Mot de passe"
              placeholderTextColor={Colors.dark.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <MaterialCommunityIcons
                name={showPassword ? 'eye-off' : 'eye'}
                size={20}
                color={Colors.dark.textSecondary}
              />
            </TouchableOpacity>
          </View>

          {/* Signup Button */}
          <TouchableOpacity 
            style={[styles.signupButton, isLoading && { opacity: 0.7 }]} 
            onPress={handleSignup}
            disabled={isLoading}
          >
            <Text style={styles.signupButtonText}>
              {isLoading ? 'Inscription...' : 'Créer un compte'}
            </Text>
          </TouchableOpacity>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Déjà un compte ? </Text>
            <TouchableOpacity onPress={() => router.push('/auth/login')}>
              <Text style={styles.footerLink}>Connexion</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: Colors.dark.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00FF88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  logoText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.dark.primary,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.dark.text,
    textAlign: 'center',
    marginBottom: 24,
  },
  roleContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
  },
  roleBtn: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  roleBtnActive: {
    backgroundColor: Colors.dark.primary,
  },
  roleBtnText: {
    color: Colors.dark.textSecondary,
    fontWeight: 'bold',
  },
  roleBtnTextActive: {
    color: '#000',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.glassBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    paddingHorizontal: 16,
    height: 56,
    marginBottom: 14,
    gap: 12,
  },
  input: {
    flex: 1,
    color: Colors.dark.text,
    fontSize: 15,
  },
  signupButton: {
    height: 56,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.dark.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#00FF88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 5,
  },
  signupButtonText: {
    color: Colors.dark.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 32,
  },
  footerText: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
  },
  footerLink: {
    color: Colors.dark.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
});
