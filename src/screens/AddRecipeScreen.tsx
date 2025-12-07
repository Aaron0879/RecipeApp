import React from 'react';
import {Alert} from 'react-native';
import {StackScreenProps} from '@react-navigation/stack';
import RecipeForm from '../components/RecipeForm';
import {RootStackParamList} from '../navigation/types';
import {RecipeFormData} from '../types/Recipe';
import {useAuth} from '../context/AuthContext';
import RecipeManager from '../services/RecipeManager';

type Props = StackScreenProps<RootStackParamList, 'AddRecipe'>;

const AddRecipeScreen: React.FC<Props> = ({navigation}) => {
  const {user} = useAuth();
  const recipeManager = RecipeManager.getInstance();

  const handleSubmit = async (data: RecipeFormData) => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to add recipes');
      return;
    }

    try {
      await recipeManager.addRecipe(data, user.id);
      Alert.alert('Success', 'Recipe added successfully', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.error('Error adding recipe:', error);
      throw error;
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <RecipeForm
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      submitLabel="Add Recipe"
    />
  );
};

export default AddRecipeScreen;
