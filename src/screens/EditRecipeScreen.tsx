import React, {useState, useEffect} from 'react';
import {Alert, ActivityIndicator, View} from 'react-native';
import {StackScreenProps} from '@react-navigation/stack';
import {SafeAreaView} from 'react-native-safe-area-context';
import RecipeForm from '../components/RecipeForm';
import {RootStackParamList} from '../navigation/types';
import {RecipeFormData, Recipe} from '../types/Recipe';
import RecipeManager from '../services/RecipeManager';
import {colors, commonStyles} from '../styles/theme';

type Props = StackScreenProps<RootStackParamList, 'EditRecipe'>;

const EditRecipeScreen: React.FC<Props> = ({route, navigation}) => {
  const {recipeId} = route.params;
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);

  const recipeManager = RecipeManager.getInstance();

  useEffect(() => {
    loadRecipe();
  }, [recipeId]);

  const loadRecipe = async () => {
    try {
      const loadedRecipe = await recipeManager.getRecipeById(recipeId);
      setRecipe(loadedRecipe);
    } catch (error) {
      console.error('Error loading recipe:', error);
      Alert.alert('Error', 'Failed to load recipe');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: RecipeFormData) => {
    try {
      await recipeManager.updateRecipe(recipeId, data);
      Alert.alert('Success', 'Recipe updated successfully', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.error('Error updating recipe:', error);
      throw error;
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  if (loading) {
    return (
      <SafeAreaView style={commonStyles.container}>
        <View style={[commonStyles.container, commonStyles.centered]}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!recipe) {
    return null;
  }

  const initialData: RecipeFormData = {
    name: recipe.name,
    typeId: recipe.typeId,
    image: recipe.image,
    description: recipe.description,
    ingredients: recipe.ingredients,
    steps: recipe.steps,
    prepTime: recipe.prepTime,
    servings: recipe.servings,
  };

  return (
    <RecipeForm
      initialData={initialData}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      submitLabel="Update Recipe"
    />
  );
};

export default EditRecipeScreen;
