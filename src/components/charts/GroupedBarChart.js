import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';
import useChartWidth from './useChartWidth';
import { colors } from '../../theme';

export default function GroupedBarChart({ data, height = 170 }) {
  const [width, onLayout] = useChartWidth();
  const maxValue = Math.max(...data.flatMap((item) => [item.income, item.expense]), 1);
  const slot = width / Math.max(data.length, 1);
  const barWidth = Math.min(slot * 0.28, 14);
  const gap = 4;
  const chartHeight = height - 18;
  const scale = (value) => Math.max((value / maxValue) * (chartHeight - 4), value > 0 ? 3 : 0);

  return (
    <View onLayout={onLayout}>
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
          const center = slot * index + slot / 2;
          const incomeHeight = scale(item.income);
          const expenseHeight = scale(item.expense);
          return [
            <Rect
              key={`${item.label}-in`}
              x={center - barWidth - gap / 2}
              y={chartHeight - incomeHeight}
              width={barWidth}
              height={incomeHeight}
              rx={barWidth / 2.5}
              fill={colors.income}
            />,
            <Rect
              key={`${item.label}-out`}
              x={center + gap / 2}
              y={chartHeight - expenseHeight}
              width={barWidth}
              height={expenseHeight}
              rx={barWidth / 2.5}
              fill={colors.secondary}
            />,
          ];
        })}
      </Svg>
      <View style={styles.labels}>
        {data.map((item) => (
          <Text key={`label-${item.label}`} style={[styles.label, { width: slot }]}>
            {item.label}
          </Text>
        ))}
      </View>
      <View style={styles.legend}>
        <LegendDot color={colors.income} label="Income" />
        <LegendDot color={colors.secondary} label="Expenses" />
      </View>
    </View>
  );
}

function LegendDot({ color, label }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  labels: { flexDirection: 'row', marginTop: 6 },
  label: { color: colors.textMuted, fontSize: 11, fontWeight: '600', textAlign: 'center' },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
});
