import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme';

export default function CategoryPicker({ categories, value, onChange }) {
  return (
    <View style={styles.grid}>
      {categories.map((category) => {
        const selected = category.id === value;
        return (
          <Pressable
            key={category.id}
            onPress={() => onChange(category.id)}
            style={[
              styles.tile,
              selected && { borderColor: category.color, backgroundColor: `${category.color}1F` },
            ]}
          >
            <View style={[styles.icon, { backgroundColor: `${category.color}26` }]}>
              <Ionicons name={category.icon} size={20} color={category.color} />
            </View>
            <Text style={[styles.label, selected && { color: colors.text }]} numberOfLines={1}>
              {category.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  tile: {
    width: '31.3%',
    margin: '1%',
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  label: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
});
