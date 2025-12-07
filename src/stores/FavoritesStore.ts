import {makeAutoObservable} from 'mobx';
import AsyncStorage from '@react-native-async-storage/async-storage';

/*
  Favorites manages 
 */
class FavoritesStore {

  favoriteIds: Set<string> = new Set();
  isLoading: boolean = false;

  private readonly STORAGE_KEY = '@RecipeApp:favorites';

  constructor() {

    makeAutoObservable(this);

    this.loadFavorites();
  }

  /*
    Load favorites from AsyncStorage
   */
  async loadFavorites() {
    try {
      this.isLoading = true;
      const stored = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const favoriteArray = JSON.parse(stored);
        this.favoriteIds = new Set(favoriteArray);
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    } finally {
      this.isLoading = false;
    }
  }

  /*
    Save favorites to AsyncStorage
   */
  private async saveFavorites() {
    try {
      const favoriteArray = Array.from(this.favoriteIds);
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(favoriteArray));
    } catch (error) {
      console.error('Error saving favorites:', error);
    }
  }


  toggleFavorite(recipeId: string) {
    if (this.favoriteIds.has(recipeId)) {
      this.favoriteIds.delete(recipeId);
    } else {
      this.favoriteIds.add(recipeId);
    }
    this.saveFavorites();
  }

  isFavorite(recipeId: string): boolean {
    return this.favoriteIds.has(recipeId);
  }

  /*
    Get all favorite recipe IDs
   */
  get favorites(): string[] {
    return Array.from(this.favoriteIds);
  }

  /*
    Get count of favorites
   */
  get count(): number {
    return this.favoriteIds.size;
  }

  /*
    Clear all favorites
   */
  clearAll() {
    this.favoriteIds.clear();
    this.saveFavorites();
  }
}


const favoritesStore = new FavoritesStore();

export default favoritesStore;
