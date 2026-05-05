import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Dimensions, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import Animated, { FadeInRight, FadeOutLeft, SlideInRight, SlideOutLeft, Layout } from 'react-native-reanimated';
import { z } from 'zod';
import { Colors, Fonts } from '@/constants/theme';
import { dashboardService } from '@/api-service/dashboard/dashboardService';
import { UpdateProfileInfoDTO } from '@/models/dashboard';

const { width } = Dimensions.get('window');

const GOALS = [
  { label: 'Perte de poids', value: 'PERTE_DE_POIDS' },
  { label: 'Prise de masse', value: 'PRISE_DE_MASSE' },
  { label: 'Remise en forme', value: 'REMISE_EN_FORME' },
  { label: 'Maintien', value: 'MAINTIEN' },
  { label: 'Préparation physique', value: 'PREPARATION_PHYSIQUE' }
];

const LEVELS = [
  { label: 'Débutant', value: 'DEBUTANT' },
  { label: 'Intermédiaire', value: 'INTERMEDIAIRE' },
  { label: 'Avancé', value: 'AVANCE' }
];

const GENDERS = [
  { label: 'Homme', value: 'HOMME' },
  { label: 'Femme', value: 'FEMME' },
  { label: 'Autre', value: 'AUTRE' }
];

const PREFERRED_TIMES = [
  { label: 'Matin', value: 'MATIN' },
  { label: 'Midi', value: 'MIDI' },
  { label: 'Soir', value: 'SOIR' },
  { label: 'Nuit', value: 'NUIT' }
];

const DIETS = [
  { label: 'Normal', value: 'NORMAL' },
  { label: 'Végétarien', value: 'VEGETARIEN' },
  { label: 'Végan', value: 'VEGAN' }
];

const TOTAL_STEPS = 4;

// --- Zod Schemas pour la validation par étape ---

const step0Schema = z.object({
  sexe: z.string().optional().or(z.literal('')),
  dateNaissance: z.string().optional().or(z.literal(''))
    .refine(val => !val || /^\d{4}-\d{2}-\d{2}$/.test(val), {
      message: "Format attendu: YYYY-MM-DD"
    }),
  poids: z.string()
    .min(1, "Le poids est requis")
    .refine(val => !isNaN(parseFloat(val)) && parseFloat(val) > 20 && parseFloat(val) < 300, {
      message: "Poids invalide (doit être entre 20 et 300 kg)"
    }),
  taille: z.string()
    .min(1, "La taille est requise")
    .refine(val => !isNaN(parseInt(val, 10)) && parseInt(val, 10) > 50 && parseInt(val, 10) < 250, {
      message: "Taille invalide (doit être entre 50 et 250 cm)"
    }),
});

const step1Schema = z.object({
  objectif: z.string().min(1, "Veuillez sélectionner un objectif"),
  niveau: z.string().min(1, "Veuillez sélectionner un niveau"),
});

const step2Schema = z.object({
  frequence: z.string().optional().or(z.literal(''))
    .refine(val => !val || (!isNaN(parseInt(val, 10)) && parseInt(val, 10) > 0 && parseInt(val, 10) <= 7), {
      message: "La fréquence doit être entre 1 et 7"
    }),
  momentPrefere: z.string().optional().or(z.literal('')),
  regime: z.string().optional().or(z.literal('')),
});

const step3Schema = z.object({
  antecedents: z.string().optional().or(z.literal('')),
  contactNom: z.string().optional().or(z.literal('')),
  contactTel: z.string().optional().or(z.literal('')),
});

export default function CompleteProfileScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // Error state mapping field names to error messages
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form states (Obligatoires)
  const [poids, setPoids] = useState('');
  const [taille, setTaille] = useState('');
  const [objectif, setObjectif] = useState('');
  const [niveau, setNiveau] = useState('');

  // Form states (Optionnels)
  const [sexe, setSexe] = useState('');
  const [dateNaissance, setDateNaissance] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [frequence, setFrequence] = useState('');
  const [momentPrefere, setMomentPrefere] = useState('');
  const [regime, setRegime] = useState('');
  const [antecedents, setAntecedents] = useState('');
  const [contactNom, setContactNom] = useState('');
  const [contactTel, setContactTel] = useState('');

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    
    if (event.type === 'set' && selectedDate) {
      // Formater la date en YYYY-MM-DD manuellement pour éviter les problèmes de fuseau horaire
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      setDateNaissance(`${year}-${month}-${day}`);
    }
  };

  // Validation function for current step
  const validateCurrentStep = (): boolean => {
    let result;
    setErrors({}); // Reset errors

    switch (currentStep) {
      case 0:
        result = step0Schema.safeParse({ sexe, dateNaissance, poids, taille });
        break;
      case 1:
        result = step1Schema.safeParse({ objectif, niveau });
        break;
      case 2:
        result = step2Schema.safeParse({ frequence, momentPrefere, regime });
        break;
      case 3:
        result = step3Schema.safeParse({ antecedents, contactNom, contactTel });
        break;
      default:
        return true;
    }

    if (!result.success) {
      const formattedErrors: Record<string, string> = {};
      result.error.issues.forEach(issue => {
        if (issue.path[0]) {
          formattedErrors[issue.path[0].toString()] = issue.message;
        }
      });
      setErrors(formattedErrors);
      return false;
    }

    return true;
  };

  const nextStep = () => {
    if (validateCurrentStep() && currentStep < TOTAL_STEPS - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setErrors({}); // Clear errors when going back
    }
  };

  const handleSave = async () => {
    // Validate final step
    if (!validateCurrentStep()) return;

    try {
      setIsLoading(true);
      const request: UpdateProfileInfoDTO = {
        poids: parseFloat(poids),
        taille: parseInt(taille, 10),
        objectif: objectif,
        niveau: niveau,
        sexe: sexe || undefined,
        dateNaissance: dateNaissance || undefined,
        frequenceEntrainementHebdomadaire: frequence ? parseInt(frequence, 10) : undefined,
        momentPrefereEntrainement: momentPrefere || undefined,
        regimeAlimentaire: regime || undefined,
        antecedentsMedicaux: antecedents || undefined,
        contactUrgenceNom: contactNom || undefined,
        contactUrgenceTelephone: contactTel || undefined,
      };

      const response = await dashboardService.updateProfile(request);
      
      Alert.alert(
        'Félicitations !', 
        response.message || 'Votre profil a été configuré avec succès.',
        [{ text: 'Découvrir mon tableau de bord', onPress: () => router.replace('/(tabs)') }]
      );
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour:', error);
      Alert.alert('Erreur', "Impossible de mettre à jour le profil. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderProgressBar = () => {
    const progress = ((currentStep + 1) / TOTAL_STEPS) * 100;
    return (
      <View style={styles.progressContainer}>
        <View style={styles.progressBarBg}>
          <Animated.View 
            style={[styles.progressBarFill, { width: `${progress}%` }]} 
            layout={Layout.springify()}
          />
        </View>
        <Text style={styles.progressText}>Étape {currentStep + 1} sur {TOTAL_STEPS}</Text>
      </View>
    );
  };

  const renderStep0 = () => (
    <Animated.View 
      key="step0" 
      entering={SlideInRight.duration(400)} 
      exiting={SlideOutLeft.duration(400)} 
      style={styles.stepContainer}
    >
      <View style={styles.stepHeader}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons name="account-details-outline" size={28} color={Colors.dark.primary} />
        </View>
        <Text style={styles.stepTitle}>Bases du profil</Text>
        <Text style={styles.stepSubtitle}>Commençons par les informations de base pour calculer vos besoins.</Text>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Sexe</Text>
        <View style={styles.optionsContainer}>
          {GENDERS.map((gender) => (
            <TouchableOpacity
              key={gender.value}
              style={[styles.optionButton, sexe === gender.value && styles.optionButtonActive]}
              onPress={() => setSexe(gender.value)}
            >
              <Text style={[styles.optionText, sexe === gender.value && styles.optionTextActive]}>
                {gender.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.sexe && <Text style={styles.errorText}>{errors.sexe}</Text>}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Date de naissance (Optionnel)</Text>
        {Platform.OS === 'web' ? (
          <View style={[styles.inputWrapper, errors.dateNaissance && styles.inputError]}>
            <MaterialCommunityIcons name="calendar" size={20} color={Colors.dark.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={Colors.dark.textSecondary}
              value={dateNaissance}
              onChangeText={setDateNaissance}
            />
          </View>
        ) : (
          <TouchableOpacity 
            style={[styles.inputWrapper, errors.dateNaissance && styles.inputError]}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="calendar" size={20} color={Colors.dark.textSecondary} style={styles.inputIcon} />
            <Text style={[styles.input, { color: dateNaissance ? Colors.dark.text : Colors.dark.textSecondary, paddingTop: Platform.OS === 'ios' ? 0 : 16 }]}>
              {dateNaissance || "Sélectionner une date"}
            </Text>
          </TouchableOpacity>
        )}
        {errors.dateNaissance && <Text style={styles.errorText}>{errors.dateNaissance}</Text>}
        
        {Platform.OS !== 'web' && showDatePicker && (
          <DateTimePicker
            testID="dateTimePicker"
            value={dateNaissance ? new Date(dateNaissance) : new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
            maximumDate={new Date()}
            themeVariant="dark"
          />
        )}
      </View>

      <View style={styles.rowInputs}>
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.label}>Poids *</Text>
          <View style={[styles.inputWrapper, errors.poids && styles.inputError]}>
            <MaterialCommunityIcons name="weight-kilogram" size={20} color={Colors.dark.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Ex: 75"
              placeholderTextColor={Colors.dark.textSecondary}
              keyboardType="numeric"
              value={poids}
              onChangeText={setPoids}
            />
          </View>
          {errors.poids && <Text style={styles.errorText}>{errors.poids}</Text>}
        </View>
        
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.label}>Taille *</Text>
          <View style={[styles.inputWrapper, errors.taille && styles.inputError]}>
            <MaterialCommunityIcons name="human-male-height" size={20} color={Colors.dark.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Ex: 175"
              placeholderTextColor={Colors.dark.textSecondary}
              keyboardType="numeric"
              value={taille}
              onChangeText={setTaille}
            />
          </View>
          {errors.taille && <Text style={styles.errorText}>{errors.taille}</Text>}
        </View>
      </View>
    </Animated.View>
  );

  const renderStep1 = () => (
    <Animated.View 
      key="step1" 
      entering={SlideInRight.duration(400)} 
      exiting={SlideOutLeft.duration(400)} 
      style={styles.stepContainer}
    >
      <View style={styles.stepHeader}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons name="target" size={28} color={Colors.dark.primary} />
        </View>
        <Text style={styles.stepTitle}>Objectifs & Niveau</Text>
        <Text style={styles.stepSubtitle}>Définissons ensemble votre but pour des recommandations précises.</Text>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Objectif principal *</Text>
        <View style={styles.optionsContainer}>
          {GOALS.map((goal) => (
            <TouchableOpacity
              key={goal.value}
              style={[
                styles.optionButton, 
                objectif === goal.value && styles.optionButtonActive,
                errors.objectif && styles.optionButtonError
              ]}
              onPress={() => setObjectif(goal.value)}
            >
              <Text style={[styles.optionText, objectif === goal.value && styles.optionTextActive]}>
                {goal.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.objectif && <Text style={styles.errorText}>{errors.objectif}</Text>}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Niveau d'expérience *</Text>
        <View style={styles.optionsContainer}>
          {LEVELS.map((level) => (
            <TouchableOpacity
              key={level.value}
              style={[
                styles.optionButton, 
                niveau === level.value && styles.optionButtonActive,
                errors.niveau && styles.optionButtonError
              ]}
              onPress={() => setNiveau(level.value)}
            >
              <Text style={[styles.optionText, niveau === level.value && styles.optionTextActive]}>
                {level.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.niveau && <Text style={styles.errorText}>{errors.niveau}</Text>}
      </View>
    </Animated.View>
  );

  const renderStep2 = () => (
    <Animated.View 
      key="step2" 
      entering={SlideInRight.duration(400)} 
      exiting={SlideOutLeft.duration(400)} 
      style={styles.stepContainer}
    >
       <View style={styles.stepHeader}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons name="calendar-clock-outline" size={28} color={Colors.dark.primary} />
        </View>
        <Text style={styles.stepTitle}>Vos habitudes</Text>
        <Text style={styles.stepSubtitle}>Pour adapter votre programme à votre rythme de vie.</Text>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Fréquence d'entraînement</Text>
        <View style={[styles.inputWrapper, errors.frequence && styles.inputError]}>
          <MaterialCommunityIcons name="calendar-refresh" size={20} color={Colors.dark.textSecondary} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Séances par semaine (Ex: 3)"
            placeholderTextColor={Colors.dark.textSecondary}
            keyboardType="numeric"
            value={frequence}
            onChangeText={setFrequence}
          />
        </View>
        {errors.frequence && <Text style={styles.errorText}>{errors.frequence}</Text>}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Moment préféré</Text>
        <View style={styles.optionsContainer}>
          {PREFERRED_TIMES.map((time) => (
            <TouchableOpacity
              key={time.value}
              style={[styles.optionButton, momentPrefere === time.value && styles.optionButtonActive]}
              onPress={() => setMomentPrefere(time.value)}
            >
              <Text style={[styles.optionText, momentPrefere === time.value && styles.optionTextActive]}>
                {time.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.momentPrefere && <Text style={styles.errorText}>{errors.momentPrefere}</Text>}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Régime alimentaire</Text>
        <View style={styles.optionsContainer}>
          {DIETS.map((diet) => (
            <TouchableOpacity
              key={diet.value}
              style={[styles.optionButton, regime === diet.value && styles.optionButtonActive]}
              onPress={() => setRegime(diet.value)}
            >
              <Text style={[styles.optionText, regime === diet.value && styles.optionTextActive]}>
                {diet.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.regime && <Text style={styles.errorText}>{errors.regime}</Text>}
      </View>
    </Animated.View>
  );

  const renderStep3 = () => (
    <Animated.View 
      key="step3" 
      entering={SlideInRight.duration(400)} 
      exiting={SlideOutLeft.duration(400)} 
      style={styles.stepContainer}
    >
      <View style={styles.stepHeader}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons name="medical-bag" size={28} color={Colors.dark.primary} />
        </View>
        <Text style={styles.stepTitle}>Santé & Sécurité</Text>
        <Text style={styles.stepSubtitle}>Pour s'entraîner en toute sérénité.</Text>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Antécédents médicaux / Blessures</Text>
        <View style={[styles.inputWrapper, { height: 100, alignItems: 'flex-start', paddingTop: 12 }, errors.antecedents && styles.inputError]}>
          <TextInput
            style={[styles.input, { textAlignVertical: 'top' }]}
            placeholder="Ex: Douleur au genou droit, asthme..."
            placeholderTextColor={Colors.dark.textSecondary}
            multiline
            numberOfLines={3}
            value={antecedents}
            onChangeText={setAntecedents}
          />
        </View>
        {errors.antecedents && <Text style={styles.errorText}>{errors.antecedents}</Text>}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Contact d'urgence (Nom)</Text>
        <View style={[styles.inputWrapper, errors.contactNom && styles.inputError]}>
          <MaterialCommunityIcons name="account-alert" size={20} color={Colors.dark.textSecondary} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Nom complet"
            placeholderTextColor={Colors.dark.textSecondary}
            value={contactNom}
            onChangeText={setContactNom}
          />
        </View>
        {errors.contactNom && <Text style={styles.errorText}>{errors.contactNom}</Text>}
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Contact d'urgence (Téléphone)</Text>
        <View style={[styles.inputWrapper, errors.contactTel && styles.inputError]}>
          <MaterialCommunityIcons name="phone" size={20} color={Colors.dark.textSecondary} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Numéro de téléphone"
            placeholderTextColor={Colors.dark.textSecondary}
            keyboardType="phone-pad"
            value={contactTel}
            onChangeText={setContactTel}
          />
        </View>
        {errors.contactTel && <Text style={styles.errorText}>{errors.contactTel}</Text>}
      </View>
    </Animated.View>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0: return renderStep0();
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      default: return renderStep0();
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => {
          if(currentStep > 0) prevStep();
          else router.back();
        }}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.dark.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Configuration</Text>
        <View style={{ width: 40 }} />
      </View>

      {renderProgressBar()}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {renderCurrentStep()}
      </ScrollView>

      {/* Footer Navigation */}
      <View style={styles.footer}>
        {currentStep < TOTAL_STEPS - 1 ? (
          <TouchableOpacity style={styles.primaryButton} onPress={nextStep}>
            <Text style={styles.primaryButtonText}>Suivant</Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color="#0D1317" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.submitButton} onPress={handleSave} disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color="#0D1317" />
            ) : (
              <>
                <Text style={styles.primaryButtonText}>Terminer mon profil</Text>
                <MaterialCommunityIcons name="check-circle" size={20} color="#0D1317" />
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.dark.glassBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: Fonts.bold,
    color: Colors.dark.text,
  },
  progressContainer: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.dark.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    fontFamily: Fonts.semiBold,
    textAlign: 'right',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  stepContainer: {
    flex: 1,
    gap: 24,
  },
  stepHeader: {
    alignItems: 'center',
    marginBottom: 10,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0, 255, 136, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 136, 0.3)',
  },
  stepTitle: {
    fontSize: 24,
    fontFamily: Fonts.bold,
    color: Colors.dark.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  stepSubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.dark.text,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.glassBg,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: Colors.dark.text,
    fontSize: 16,
  },
  inputError: {
    borderColor: '#FF6B6B',
    borderWidth: 1,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 12,
    marginLeft: 4,
    marginTop: 2,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: Colors.dark.glassBg,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
  },
  optionButtonActive: {
    backgroundColor: 'rgba(0, 255, 136, 0.15)',
    borderColor: Colors.dark.primary,
  },
  optionButtonError: {
    borderColor: '#FF6B6B',
  },
  optionText: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  optionTextActive: {
    color: Colors.dark.primary,
    fontWeight: 'bold',
  },
  footer: {
    padding: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    backgroundColor: Colors.dark.background,
  },
  primaryButton: {
    flexDirection: 'row',
    backgroundColor: Colors.dark.text,
    borderRadius: 16,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: Colors.dark.primary,
    borderRadius: 16,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: Colors.dark.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryButtonText: {
    color: '#0D1317',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
