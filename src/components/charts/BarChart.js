import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';
import useChartWidth from './useChartWidth';
import { colors } from '../../theme';

export default function BarChart({ data, height = 160, color = colors.primary, highlightColor = colors.secondary, formatValue }) {
  const [width, onLayout] = useChartWidth();
  const maxValue = Math.max(...data.map((item) => item.value), 1);
  const slot = width / Math.max(data.length, 1);
  const barWidth = Math.min(slot * 0.55, 28);
  const chartHeight = height - 18;
  const peakIndex = data.findIndex((item) => item.value === maxValue && maxValue > 0);

  return (
    <View onLayout={onLayout}>
      {formatValue && peakIndex >= 0 ? (
        <Text style={styles.peak}>Peak {formatValue(maxValue)}</Text>
      ) : null}
      <Svg width={width} height={chartHeight}>
        {[0.25, 0.5, 0.75].map((fraction) => (
          <Line
            key={fraction}
            x1={0}
            x2={width}
            y1={chartHeight * fraction}
            y2={chartHeight * fraction}
            stroke={colors.border}
            strokeDasharray="4 6"
          />
        ))}
        {data.map((item, index) => {
          const barHeight = Math.max((item.value / maxValue) * (chartHeight - 6), item.value > 0 ? 4 : 2);
          return (
            <Rect
              key={item.key || item.label + index}
              x={slot * index + (slot - barWidth) / 2}
              y={chartHeight - barHeight}
              width={barWidth}
              height={barHeight}
              rx={Math.min(8, barWidth / 2)}
              fill={item.highlight ? highlightColor : color}
              opacity={item.value > 0 ? 1 : 0.25}
            />
          );
        })}
      </Svg>
      <View style={styles.labels}>
        {data.map((item, index) => (
          <Text
            key={`label-${item.key || item.label + index}`}
            style={[styles.label, { width: slot }, item.highlight && styles.labelActive]}
            numberOfLines={1}
          >
            {item.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  peak: { color: colors.textMuted, fontSize: 11, fontWeight: '600', textAlign: 'right', marginBottom: 6 },
  labels: { flexDirection: 'row', marginTop: 6 },
  label: { color: colors.textMuted, fontSize: 11, fontWeight: '600', textAlign: 'center' },
  labelActive: { color: colors.text },
});
