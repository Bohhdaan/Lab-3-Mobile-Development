import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { startPersistence, store } from './src/redux/store';
import { loadPersistedState } from './src/redux/persistence';
import { hydrateState } from './src/redux/actions';
import RootNavigator from './src/navigation/RootNavigator';
import Toast from './src/components/Toast';
import { colors, navigationTheme } from './src/theme';

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let unsubscribe;
    loadPersistedState().then((saved) => {
      if (saved) store.dispatch(hydrateState(saved));
      unsubscribe = startPersistence();
      setReady(true);
    });
    return () => unsubscribe?.();
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        {ready ? (
          <NavigationContainer theme={navigationTheme}>
            <RootNavigator />
          </NavigationContainer>
        ) : (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.primary} size="large" />
          </View>
        )}
        <Toast />
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
});
