import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';
import useChartWidth from './useChartWidth';
import { colors } from '../../theme';

function buildPath(points) {
  return points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    const previous = points[index - 1];
    const midX = (previous.x + point.x) / 2;
    return `${path} C ${midX} ${previous.y}, ${midX} ${point.y}, ${point.x} ${point.y}`;
  }, '');
}

export default function LineChart({ values, height = 140, color = colors.primary, limit, labels = [] }) {
  const [width, onLayout] = useChartWidth();
  const padding = 6;
  const maxValue = Math.max(...values, limit || 0, 1) * 1.08;
  const stepX = values.length > 1 ? (width - padding * 2) / (values.length - 1) : 0;
  const toY = (value) => height - padding - (value / maxValue) * (height - padding * 2);
  const points = values.map((value, index) => ({ x: padding + index * stepX, y: toY(value) }));
  const linePath = points.length ? buildPath(points) : '';
  const lastPoint = points[points.length - 1];
  const areaPath = lastPoint
    ? `${linePath} L ${lastPoint.x} ${height} L ${points[0].x} ${height} Z`
    : '';
  const limitY = limit ? toY(limit) : null;

  return (
    <View onLayout={onLayout}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="area" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity="0.28" />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        {limitY !== null ? (
          <Line x1={0} x2={width} y1={limitY} y2={limitY} stroke={colors.warning} strokeDasharray="5 5" strokeWidth={1} />
        ) : null}
        {areaPath ? <Path d={areaPath} fill="url(#area)" /> : null}
        {linePath ? <Path d={linePath} stroke={color} strokeWidth={2.5} fill="none" strokeLinecap="round" /> : null}
        {lastPoint ? (
          <>
            <Circle cx={lastPoint.x} cy={lastPoint.y} r={7} fill={color} opacity={0.25} />
            <Circle cx={lastPoint.x} cy={lastPoint.y} r={4} fill={color} />
          </>
        ) : null}
      </Svg>
      {labels.length ? (
        <View style={styles.labels}>
          {labels.map((label) => (
            <Text key={label} style={styles.label}>
              {label}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  label: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
});
