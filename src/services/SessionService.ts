import * as SecureStore from 'expo-secure-store';
import {User, AuthSession} from '../types/User';

/*
  SessionService handles storage
 */
class SessionService {
  private static instance: SessionService;
  private readonly AUTH_TOKEN_KEY = 'RecipeApp_authToken';
  private readonly USER_DATA_KEY = 'RecipeApp_userData';

  private constructor() {}


  public static getInstance(): SessionService {
    if (!SessionService.instance) {
      SessionService.instance = new SessionService();
    }
    return SessionService.instance;
  }

  /*
   Save authentication session securely

   */
  public async saveSession(session: AuthSession): Promise<void> {
    try {
      await SecureStore.setItemAsync(this.AUTH_TOKEN_KEY, session.token);
      await SecureStore.setItemAsync(
        this.USER_DATA_KEY,
        JSON.stringify(session.user),
      );
    } catch (error) {
      console.error('Error saving session:', error);
      throw new Error('Failed to save session');
    }
  }

  /*
    Get current session token

   */
  public async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(this.AUTH_TOKEN_KEY);
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }


  public async getUser(): Promise<User | null> {
    try {
      const userData = await SecureStore.getItemAsync(this.USER_DATA_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  public async hasSession(): Promise<boolean> {
    try {
      const token = await this.getToken();
      return token !== null;
    } catch (error) {
      console.error('Error checking session:', error);
      return false;
    }
  }


  public async clearSession(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(this.AUTH_TOKEN_KEY);
      await SecureStore.deleteItemAsync(this.USER_DATA_KEY);
    } catch (error) {
      console.error('Error clearing session:', error);
      throw new Error('Failed to clear session');
    }
  }
}

export default SessionService;
