import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'spendly:state:v1';

export async function loadPersistedState() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function savePersistedState(state) {
  try {
    const { transactions, budget, settings } = state;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ transactions, budget, settings }));
  } catch (error) {
    console.warn('Failed to save state', error);
  }
}
