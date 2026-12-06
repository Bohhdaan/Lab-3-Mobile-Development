import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../theme';

export default function ScreenHeader({ title, subtitle, actionIcon, onAction, actionLabel }) {
  return (
    <View style={styles.container}>
      <View style={styles.texts}>
        <Text style={typography.h1}>{title}</Text>
        {subtitle ? <Text style={[typography.caption, styles.subtitle]}>{subtitle}</Text> : null}
      </View>
      {actionIcon ? (
        <Pressable
          onPress={onAction}
          accessibilityLabel={actionLabel}
          style={({ pressed }) => [styles.action, pressed && { opacity: 0.7 }]}
          hitSlop={8}
        >
          <Ionicons name={actionIcon} size={22} color={colors.background} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', paddingTop: spacing.md },
  texts: { flex: 1 },
  subtitle: { marginTop: 2 },
  action: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
