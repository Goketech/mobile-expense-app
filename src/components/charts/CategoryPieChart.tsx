import { COLORS, SPACING, TYPOGRAPHY } from '@/src/constants/theme';
import { formatCurrency } from '@/src/utils/formatters';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';

interface CategoryData {
  value: number;
  color: string;
  text: string;
  category: string;
  categoryId?: string;
}

interface CategoryPieChartProps {
  data: CategoryData[];
  title?: string;
  onCategoryPress?: (categoryId: string) => void;
}

export const CategoryPieChart: React.FC<CategoryPieChartProps> = ({ 
  data, 
  title = "Spending by Category",
  onCategoryPress
}) => {
  const totalAmount = data.reduce((sum, item) => sum + item.value, 0);

  const chartData = data.map((item, index) => ({
    value: item.value,
    color: item.color,
    text: `${((item.value / totalAmount) * 100).toFixed(1)}%`,
    label: item.category,
  }));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      
      {data.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No data available</Text>
        </View>
      ) : (
        <View style={styles.chartContainer}>
          <PieChart
            data={chartData}
            radius={90}
            textColor={COLORS.text}
            textSize={10}
            showText={false}
            showTextBackground={false}
            textBackgroundColor="transparent"
            innerRadius={60}
            donut={true}
            strokeColor={COLORS.surface}
            strokeWidth={2}
            labelsPosition="outward"
            centerLabelComponent={() => (
              <View style={styles.centerLabel}>
                <Text style={styles.centerText}>Total</Text>
                <Text style={styles.centerAmount}>{formatCurrency(totalAmount)}</Text>
              </View>
            )}
          />
          
          <View style={styles.legend}>
            {data.map((item, index) => (
              <TouchableOpacity 
                key={index} 
                style={styles.legendItem}
                onPress={() => onCategoryPress && item.categoryId && onCategoryPress(item.categoryId)}
                activeOpacity={onCategoryPress ? 0.7 : 1}
              >
                <View style={[styles.legendColor, { backgroundColor: item.color }]} />
                <Text style={styles.legendText}>{item.category}</Text>
                <Text style={styles.legendAmount}>{formatCurrency(item.value)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
  },
  title: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  chartContainer: {
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  centerLabel: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  centerAmount: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 14,
    textAlign: 'center',
  },
  legend: {
    marginTop: SPACING.lg,
    width: '100%',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: SPACING.sm,
  },
  legendText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    flex: 1,
  },
  legendAmount: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontWeight: '500',
  },
});
