import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Picker} from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import {MaterialIcons as Icon} from '@expo/vector-icons';
import {RecipeFormData, RecipeType} from '../types/Recipe';
import recipeTypesData from '../data/recipetypes.json';
import {colors, spacing, typography, commonStyles} from '../styles/theme';

interface RecipeFormProps {
  initialData?: RecipeFormData;
  onSubmit: (data: RecipeFormData) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}

const RecipeForm: React.FC<RecipeFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  submitLabel,
}) => {
  const [name, setName] = useState(initialData?.name || '');
  const [typeId, setTypeId] = useState(initialData?.typeId || '');
  const [image, setImage] = useState(initialData?.image || '');
  const [description, setDescription] = useState(
    initialData?.description || '',
  );
  const [ingredients, setIngredients] = useState<string[]>(
    initialData?.ingredients || [''],
  );
  const [steps, setSteps] = useState<string[]>(initialData?.steps || ['']);
  const [prepTime, setPrepTime] = useState(
    initialData?.prepTime?.toString() || '',
  );
  const [servings, setServings] = useState(
    initialData?.servings?.toString() || '',
  );
  const [loading, setLoading] = useState(false);
  const [recipeTypes] = useState<RecipeType[]>(recipeTypesData as RecipeType[]);

  const handleImagePick = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Permission Required', 'You need to grant camera roll permissions to select images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0].uri);
    }
  };

  const addIngredient = () => {
    setIngredients([...ingredients, '']);
  };

  const removeIngredient = (index: number) => {
    if (ingredients.length > 1) {
      setIngredients(ingredients.filter((_, i) => i !== index));
    }
  };

  const updateIngredient = (index: number, value: string) => {
    const newIngredients = [...ingredients];
    newIngredients[index] = value;
    setIngredients(newIngredients);
  };

  const addStep = () => {
    setSteps([...steps, '']);
  };

  const removeStep = (index: number) => {
    if (steps.length > 1) {
      setSteps(steps.filter((_, i) => i !== index));
    }
  };

  const updateStep = (index: number, value: string) => {
    const newSteps = [...steps];
    newSteps[index] = value;
    setSteps(newSteps);
  };

  const validateForm = (): boolean => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Please enter recipe name');
      return false;
    }
    if (!typeId) {
      Alert.alert('Validation Error', 'Please select recipe type');
      return false;
    }
    if (!image.trim()) {
      Alert.alert('Validation Error', 'Please select an image');
      return false;
    }
    if (!description.trim()) {
      Alert.alert('Validation Error', 'Please enter description');
      return false;
    }
    if (ingredients.filter(i => i.trim()).length === 0) {
      Alert.alert('Validation Error', 'Please add at least one ingredient');
      return false;
    }
    if (steps.filter(s => s.trim()).length === 0) {
      Alert.alert('Validation Error', 'Please add at least one step');
      return false;
    }
    if (!prepTime || parseInt(prepTime, 10) <= 0) {
      Alert.alert('Validation Error', 'Please enter valid prep time');
      return false;
    }
    if (!servings || parseInt(servings, 10) <= 0) {
      Alert.alert('Validation Error', 'Please enter valid servings');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const formData: RecipeFormData = {
        name: name.trim(),
        typeId,
        image: image.trim(),
        description: description.trim(),
        ingredients: ingredients.filter(i => i.trim()).map(i => i.trim()),
        steps: steps.filter(s => s.trim()).map(s => s.trim()),
        prepTime: parseInt(prepTime, 10),
        servings: parseInt(servings, 10),
      };

      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting form:', error);
      Alert.alert('Error', 'Failed to save recipe');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={commonStyles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {submitLabel.replace('Recipe', '').trim()}
          </Text>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSubmit}
            disabled={loading}>
            <Text style={styles.saveText}>
              {loading ? 'Saving...' : submitLabel.split(' ')[0]}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView}>
          <View style={styles.form}>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Recipe Image *</Text>
              <TouchableOpacity
                style={styles.imagePicker}
                onPress={handleImagePick}>
                {image ? (
                  <Image source={{uri: image}} style={styles.imagePreview} />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Icon name="add-a-photo" size={48} color={colors.textMuted} />
                    <Text style={styles.imagePlaceholderText}>
                      Tap to select image
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* Name */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Recipe Name *</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Enter recipe name"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            {/* Type */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Recipe Type *</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={typeId}
                  onValueChange={setTypeId}
                  style={styles.picker}
                  dropdownIconColor={colors.text}
                  itemStyle={styles.pickerItem}>
                  <Picker.Item label="Select type..." value="" color={colors.textMuted} />
                  {recipeTypes.map(type => (
                    <Picker.Item key={type.id} label={type.name} value={type.id} color={colors.text} />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Description */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Description *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Enter recipe description"
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            {/* Prep Time */}
            <View style={styles.row}>
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Prep Time (min) *</Text>
                <TextInput
                  style={styles.input}
                  value={prepTime}
                  onChangeText={setPrepTime}
                  placeholder="30"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                />
              </View>

              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Servings *</Text>
                <TextInput
                  style={styles.input}
                  value={servings}
                  onChangeText={setServings}
                  placeholder="4"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                />
              </View>
            </View>

            {/* Ingredients */}
            <View style={styles.formGroup}>
              <View style={styles.sectionHeader}>
                <Text style={styles.label}>Ingredients *</Text>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={addIngredient}>
                  <Icon name="add" size={20} color={colors.white} />
                  <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
              {ingredients.map((ingredient, index) => (
                <View key={index} style={styles.listItemContainer}>
                  <TextInput
                    style={[styles.input, styles.listInput]}
                    value={ingredient}
                    onChangeText={value => updateIngredient(index, value)}
                    placeholder={`Ingredient ${index + 1}`}
                    placeholderTextColor={colors.textMuted}
                  />
                  {ingredients.length > 1 && (
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removeIngredient(index)}>
                      <Icon name="close" size={20} color={colors.error} />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>

            {/* Steps */}
            <View style={styles.formGroup}>
              <View style={styles.sectionHeader}>
                <Text style={styles.label}>Steps *</Text>
                <TouchableOpacity style={styles.addButton} onPress={addStep}>
                  <Icon name="add" size={20} color={colors.white} />
                  <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
              {steps.map((step, index) => (
                <View key={index} style={styles.listItemContainer}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <TextInput
                    style={[styles.input, styles.stepInput]}
                    value={step}
                    onChangeText={value => updateStep(index, value)}
                    placeholder={`Step ${index + 1}`}
                    placeholderTextColor={colors.textMuted}
                    multiline
                  />
                  {steps.length > 1 && (
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removeStep(index)}>
                      <Icon name="close" size={20} color={colors.error} />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    ...typography.h2,
  },
  cancelButton: {
    padding: spacing.sm,
  },
  cancelText: {
    ...typography.body,
    color: colors.textLight,
  },
  saveButton: {
    padding: spacing.sm,
  },
  saveText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  form: {
    padding: spacing.md,
  },
  formGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    ...commonStyles.label,
  },
  input: {
    ...commonStyles.input,
  },
  textArea: {
    minHeight: 100,
    paddingTop: spacing.md,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.white,
    overflow: 'hidden',
    height: 50,
  },
  picker: {
    height: 50,
    backgroundColor: colors.white,
    color: colors.text,
    fontSize: 16,
    marginTop: -35,
    marginBottom: 20,
  },
  pickerItem: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    height: 120,
  },
  imagePicker: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.border,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfWidth: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  addButtonText: {
    color: colors.white,
    marginLeft: spacing.xs,
    fontWeight: '600',
  },
  listItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  listInput: {
    flex: 1,
    marginBottom: 0,
  },
  stepInput: {
    flex: 1,
    marginBottom: 0,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  stepNumberText: {
    color: colors.white,
    fontWeight: '700',
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
});

export default RecipeForm;
