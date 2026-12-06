import { StyleSheet, View } from 'react-native';
import { colors, radius } from '../theme';

export function getStatusColor(status, fallback = colors.primary) {
  if (status === 'exceeded') return colors.expense;
  if (status === 'warning') return colors.warning;
  return fallback;
}

export default function ProgressBar({ ratio, color = colors.primary, height = 8, trackColor = colors.surfaceLight }) {
  const width = `${Math.min(Math.max(ratio, 0), 1) * 100}%`;
  return (
    <View style={[styles.track, { height, backgroundColor: trackColor, borderRadius: height }]}>
      <View style={[styles.fill, { width, backgroundColor: color, borderRadius: height }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden', borderRadius: radius.round },
  fill: { height: '100%' },
});
