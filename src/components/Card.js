import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

export default function Card({ children, style, onPress, variant = 'default' }) {
  const cardStyle = [styles.card, variant === 'highlight' && styles.highlight, style];
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [cardStyle, pressed && styles.pressed]}>
        {children}
      </Pressable>
    );
  }
  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  highlight: {
    backgroundColor: '#0F2A1F',
    borderColor: 'rgba(34, 197, 94, 0.35)',
  },
  pressed: { opacity: 0.85 },
});
