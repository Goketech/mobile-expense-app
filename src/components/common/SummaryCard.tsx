import { BORDER_RADIUS, COLORS, SPACING, TYPOGRAPHY } from '@/src/constants/theme';
import { formatCurrency } from '@/src/utils/formatters';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface SummaryCardProps {
  title: string;
  amount: number;
  icon?: string;
  color?: string;
  onPress?: () => void;
  isCurrency?: boolean;
  suffix?: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  amount,
  icon = '💰',
  color = COLORS.primary,
  onPress,
  isCurrency = true,
  suffix,
}) => {
  const displayValue = isCurrency ? formatCurrency(amount) : `${amount}${suffix ? suffix : ''}`;
  return (
    <TouchableOpacity 
      style={[styles.container, { borderLeftColor: color }]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.header}>
        <Text style={styles.icon}>{icon}</Text>
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={[styles.amount, { color }]}>{displayValue}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderLeftWidth: 4,
    marginVertical: SPACING.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  icon: {
    fontSize: 16,
    marginRight: SPACING.xs,
  },
  title: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    flex: 1,
  },
  amount: {
    ...TYPOGRAPHY.h2,
    fontWeight: 'bold',
  },
});
