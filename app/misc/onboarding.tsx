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
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';

const STEPS = ['Informations', 'Objectifs', 'Préférences'];

export default function OnboardingScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const [sex, setSex] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const router = useRouter();

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.dark.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          <Text style={styles.title}>Remplissez le formulaire</Text>

          {/* Stepper */}
          <View style={styles.stepperRow}>
            {STEPS.map((step, i) => (
              <View key={i} style={styles.stepCol}>
                <View style={[styles.stepDot, i <= currentStep && styles.stepDotActive]}>
                  {i < currentStep ? (
                    <MaterialCommunityIcons name="check" size={14} color="#0D1317" />
                  ) : (
                    <Text style={[styles.stepNumber, i <= currentStep && styles.stepNumberActive]}>
                      {i + 1}
                    </Text>
                  )}
                </View>
                <Text style={[styles.stepLabel, i <= currentStep && styles.stepLabelActive]}>{step}</Text>
                {i < STEPS.length - 1 && (
                  <View style={[styles.stepLine, i < currentStep && styles.stepLineActive]} />
                )}
              </View>
            ))}
          </View>

          {/* Form Fields */}
          <View style={styles.form}>
            <View style={styles.inputWrap}>
              <MaterialCommunityIcons name="account-group-outline" size={20} color={Colors.dark.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="Sexe"
                placeholderTextColor={Colors.dark.textSecondary}
                value={sex}
                onChangeText={setSex}
              />
            </View>

            <View style={styles.inputWrap}>
              <MaterialCommunityIcons name="scale-bathroom" size={20} color={Colors.dark.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="Poids (kg)"
                placeholderTextColor={Colors.dark.textSecondary}
                value={weight}
                onChangeText={setWeight}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputWrap}>
              <MaterialCommunityIcons name="human-male-height" size={20} color={Colors.dark.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="Taille (cm)"
                placeholderTextColor={Colors.dark.textSecondary}
                value={height}
                onChangeText={setHeight}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Next Button */}
          <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
            <Text style={styles.nextButtonText}>
              {currentStep < STEPS.length - 1 ? 'Suivant' : 'Terminer'}
            </Text>
          </TouchableOpacity>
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.dark.text,
    textAlign: 'center',
    marginBottom: 32,
  },
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  stepCol: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.dark.glassBg,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDotActive: {
    backgroundColor: Colors.dark.primary,
    borderColor: Colors.dark.primary,
  },
  stepNumber: {
    fontSize: 13,
    fontWeight: 'bold',
    color: Colors.dark.textSecondary,
  },
  stepNumberActive: {
    color: '#0D1317',
  },
  stepLabel: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
    position: 'absolute',
    top: 38,
    width: 80,
    textAlign: 'center',
    left: -24,
  },
  stepLabelActive: {
    color: Colors.dark.primary,
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: Colors.dark.glassBorder,
    marginHorizontal: 8,
  },
  stepLineActive: {
    backgroundColor: Colors.dark.primary,
  },
  form: {
    marginTop: 20,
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
  nextButton: {
    height: 56,
    borderRadius: 14,
    backgroundColor: Colors.dark.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#00FF88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  nextButtonText: {
    color: '#0D1317',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
