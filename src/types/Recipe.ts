export interface RecipeType {
  id: string;
  name: string;
  description: string;
}

export interface Recipe {
  id: string;
  userId: string;
  name: string;
  typeId: string;
  image: string;
  description: string;
  ingredients: string[];
  steps: string[];
  prepTime: number;
  servings: number;
  createdAt: string;
  updatedAt: string;
}

export interface RecipeFormData {
  name: string;
  typeId: string;
  image: string;
  description: string;
  ingredients: string[];
  steps: string[];
  prepTime: number;
  servings: number;
}
