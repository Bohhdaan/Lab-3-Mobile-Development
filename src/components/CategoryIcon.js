import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCategory } from '../constants/categories';

export default function CategoryIcon({ categoryId, size = 44 }) {
  const category = getCategory(categoryId);
  return (
    <View
      style={[
        styles.container,
        { width: size, height: size, borderRadius: size * 0.32, backgroundColor: `${category.color}26` },
      ]}
    >
      <Ionicons name={category.icon} size={size * 0.48} color={category.color} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
});
