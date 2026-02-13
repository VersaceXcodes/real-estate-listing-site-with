import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// Storage abstraction that works on both native and web
export const authStorage = {
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      // Use localStorage on web
      try {
        localStorage.setItem(key, value);
      } catch (error) {
        console.error('Failed to save to localStorage:', error);
        throw error;
      }
    } else {
      // Use SecureStore on native
      await SecureStore.setItemAsync(key, value);
    }
  },

  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      // Use localStorage on web
      try {
        return localStorage.getItem(key);
      } catch (error) {
        console.error('Failed to read from localStorage:', error);
        return null;
      }
    } else {
      // Use SecureStore on native
      return await SecureStore.getItemAsync(key);
    }
  },

  async deleteItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      // Use localStorage on web
      try {
        localStorage.removeItem(key);
      } catch (error) {
        console.error('Failed to remove from localStorage:', error);
      }
    } else {
      // Use SecureStore on native
      await SecureStore.deleteItemAsync(key);
    }
  },
};
