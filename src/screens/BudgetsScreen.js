import { StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import ScreenContainer from '../components/ScreenContainer';
import ScreenHeader from '../components/ScreenHeader';
import MonthSelector from '../components/MonthSelector';
import Card from '../components/Card';
import SectionHeader from '../components/SectionHeader';
import BudgetRow from '../components/BudgetRow';
import PrimaryButton from '../components/PrimaryButton';
import EmptyState from '../components/EmptyState';
import DonutChart from '../components/charts/DonutChart';
import { getStatusColor } from '../components/ProgressBar';
import useMoney from '../hooks/useMoney';
import {
  selectBudgetOverview,
  selectCategoryBudgetStatus,
  selectCategoryBudgets,
  selectCurrency,
  selectSelectedMonth,
  selectSettings,
} from '../redux/selectors';
import { setSelectedMonth } from '../redux/slices/uiSlice';
import { getCategory } from '../constants/categories';
import { formatMonthLabel } from '../utils/dates';
import { formatPercent } from '../utils/format';
import { colors, radius, spacing, typography } from '../theme';

export default function BudgetsScreen({ navigation }) {
  const dispatch = useDispatch();
  const money = useMoney();
  const currency = useSelector(selectCurrency);
  const { showBudgetWarnings } = useSelector(selectSettings);
  const selectedMonth = useSelector(selectSelectedMonth);
  const overview = useSelector(selectBudgetOverview);
  const categoryStatus = useSelector(selectCategoryBudgetStatus);
  const categoryBudgets = useSelector(selectCategoryBudgets);

  const allocated = Object.values(categoryBudgets).reduce((sum, value) => sum + value, 0);
  const statusColor = showBudgetWarnings ? getStatusColor(overview.status) : colors.primary;
  const alerts = categoryStatus.filter((item) => item.status === 'warning' || item.status === 'exceeded');
  const editBudget = (categoryId) => navigation.navigate('EditBudget', categoryId ? { categoryId } : undefined);

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Budgets"
        subtitle={`Plan for ${formatMonthLabel(selectedMonth)}`}
        actionIcon="create-outline"
        actionLabel="Edit budgets"
        onAction={() => editBudget()}
      />
      <MonthSelector value={selectedMonth} onChange={(month) => dispatch(setSelectedMonth(month))} />

      <Card>
        <View style={styles.overview}>
          <DonutChart
            size={136}
            strokeWidth={14}
            segments={[
              { key: 'spent', value: Math.min(overview.spent, overview.budget || overview.spent), color: statusColor },
              { key: 'left', value: Math.max(overview.remaining, 0), color: 'transparent' },
            ]}
          >
            <Text style={styles.ratio}>{formatPercent(overview.ratio)}</Text>
            <Text style={typography.small}>USED</Text>
          </DonutChart>
          <View style={styles.overviewText}>
            <OverviewLine label="Monthly budget" value={money(overview.budget)} />
            <OverviewLine label="Spent" value={money(overview.spent)} color={statusColor} />
            <OverviewLine
              label={overview.remaining >= 0 ? 'Remaining' : 'Over budget'}
              value={money(Math.abs(overview.remaining))}
              color={overview.remaining >= 0 ? colors.income : colors.expense}
            />
          </View>
        </View>
        <PrimaryButton
          title="Change monthly budget"
          icon="options-outline"
          variant="secondary"
          onPress={() => editBudget()}
          style={styles.button}
        />
      </Card>

      {showBudgetWarnings && overview.status !== 'ok' ? (
        <View style={[styles.alert, { borderColor: statusColor, backgroundColor: `${statusColor}18` }]}>
          <Ionicons name="warning" size={22} color={statusColor} />
          <View style={styles.alertText}>
            <Text style={[typography.h3, { color: statusColor }]}>
              {overview.status === 'exceeded' ? 'Budget exceeded' : 'Approaching your limit'}
            </Text>
            <Text style={typography.caption}>
              {overview.status === 'exceeded'
                ? `You spent ${money(-overview.remaining)} more than planned this month.`
                : `Only ${money(overview.remaining)} left of your monthly budget.`}
            </Text>
          </View>
        </View>
      ) : null}

      {showBudgetWarnings && alerts.length ? (
        <Card>
          <SectionHeader title="Category alerts" />
          {alerts.map((item) => (
            <View key={item.categoryId} style={styles.alertRow}>
              <View style={[styles.alertDot, { backgroundColor: getStatusColor(item.status) }]} />
              <Text style={[typography.body, styles.alertLabel]}>{getCategory(item.categoryId).label}</Text>
              <Text style={[typography.caption, { color: getStatusColor(item.status) }]}>
                {item.status === 'exceeded'
                  ? `${money(-item.remaining)} over`
                  : `${formatPercent(item.ratio)} used`}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}

      <Card>
        <SectionHeader title="Category budgets" actionLabel="Edit" onAction={() => editBudget()} />
        <Text style={[typography.caption, styles.allocated]}>
          {money(allocated)} allocated of {money(overview.budget)}
          {allocated > overview.budget ? ' · exceeds monthly budget' : ''}
        </Text>
        {categoryStatus.length ? (
          categoryStatus.map((item) => (
            <BudgetRow
              key={item.categoryId}
              item={item}
              currency={currency}
              showWarnings={showBudgetWarnings}
              onPress={() => navigation.navigate('CategoryDetails', { categoryId: item.categoryId })}
            />
          ))
        ) : (
          <EmptyState icon="wallet-outline" title="No category budgets" message="Set limits for categories to track them here." />
        )}
      </Card>
    </ScreenContainer>
  );
}

function OverviewLine({ label, value, color = colors.text }) {
  return (
    <View>
      <Text style={typography.caption}>{label}</Text>
      <Text style={[styles.lineValue, { color }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overview: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl },
  overviewText: { flex: 1, gap: spacing.sm },
  ratio: { color: colors.text, fontSize: 24, fontWeight: '800' },
  lineValue: { fontSize: 18, fontWeight: '800' },
  button: { marginTop: spacing.lg },
  alert: {
    flexDirection: 'row',
    gap: spacing.md,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
  },
  alertText: { flex: 1, gap: 2 },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 6 },
  alertDot: { width: 8, height: 8, borderRadius: 4 },
  alertLabel: { flex: 1 },
  allocated: { marginTop: -spacing.sm, marginBottom: spacing.xs },
});
