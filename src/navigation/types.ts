import {Recipe} from '../types/Recipe';

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  RecipeList: undefined;
  RecipeDetail: {recipeId: string};
  AddRecipe: undefined;
  EditRecipe: {recipeId: string};
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
