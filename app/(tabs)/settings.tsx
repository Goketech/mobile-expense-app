import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/src/components/common/Button';
import { Card } from '@/src/components/common/Card';
import { COLORS, SPACING, TYPOGRAPHY } from '@/src/constants/theme';
import { backupData, exportToCSV, exportToPDF, restoreData } from '@/src/services/exportService';
import { STORAGE_KEYS, setData } from '@/src/services/storage';
import { useCategoryStore } from '@/src/store/categoryStore';
import { useExpenseStore } from '@/src/store/expenseStore';

export default function SettingsScreen() {
  const expenses = useExpenseStore((state) => state.expenses);
  const categories = useCategoryStore((state) => state.categories);
  const loadExpenses = useExpenseStore((state) => state.loadExpenses);
  const loadCategories = useCategoryStore((state) => state.loadCategories);
  const [loading, setLoading] = useState(false);

  const handleExportCSV = async () => {
    if (expenses.length === 0) {
      Alert.alert('No Data', 'No expenses found to export.');
      return;
    }

    setLoading(true);
    try {
      const result = await exportToCSV(expenses, categories);
      if (result.success) {
        Alert.alert('Success', 'Expenses exported to CSV successfully!');
      } else {
        Alert.alert('Error', 'Failed to export expenses to CSV.');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred while exporting.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = async () => {
    if (expenses.length === 0) {
      Alert.alert('No Data', 'No expenses found to export.');
      return;
    }

    setLoading(true);
    try {
      const result = await exportToPDF(expenses, categories);
      if (result.success) {
        Alert.alert('Success', 'Expense report generated successfully!');
      } else {
        Alert.alert('Error', 'Failed to generate PDF report.');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred while generating report.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackup = async () => {
    setLoading(true);
    try {
      const result = await backupData(expenses, categories);
      if (result.success) {
        Alert.alert('Success', 'Backup created successfully!');
      } else {
        Alert.alert('Error', 'Failed to create backup.');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred while creating backup.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    Alert.alert(
      'Restore Data',
      'This will replace all your current data. Are you sure you want to continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Restore', 
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const result = await restoreData();
              if (result.success && result.data) {
                // Save restored data
                await setData(STORAGE_KEYS.EXPENSES, result.data.expenses);
                await setData(STORAGE_KEYS.CATEGORIES, result.data.categories);
                
                // Reload data in stores
                await loadExpenses();
                await loadCategories();
                
                Alert.alert('Success', 'Data restored successfully!');
              } else if (result.error === 'Cancelled') {
                // User cancelled, do nothing
              } else {
                Alert.alert('Error', 'Failed to restore data. Please check the file format.');
              }
            } catch (error) {
              Alert.alert('Error', 'An unexpected error occurred while restoring data.');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const handleClearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your expenses and custom categories. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear All', 
          style: 'destructive',
          onPress: async () => {
            try {
              // Clear all data from storage
              await setData(STORAGE_KEYS.EXPENSES, []);
              await setData(STORAGE_KEYS.CATEGORIES, []);
              
              // Reload empty data
              await loadExpenses();
              await loadCategories();
              
              Alert.alert('Success', 'All data cleared successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data.');
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Manage your app preferences</Text>
        </View>

        <Card title="Export Data" style={styles.card}>
          <View style={styles.section}>
            <Text style={styles.sectionDescription}>
              Export your expenses to share or backup your data
            </Text>
            <View style={styles.buttonGroup}>
              <Button
                title={loading ? 'Exporting CSV…' : 'Quick Export CSV'}
                onPress={handleExportCSV}
                disabled={loading}
                style={styles.exportButton}
              />
              <Button
                title="Export as CSV"
                onPress={handleExportCSV}
                disabled={loading}
                style={styles.exportButton}
              />
              <Button
                title="Export as PDF"
                onPress={handleExportPDF}
                disabled={loading}
                style={styles.exportButton}
              />
            </View>
          </View>
        </Card>

        <Card title="Backup & Restore" style={styles.card}>
          <View style={styles.section}>
            <Text style={styles.sectionDescription}>
              Create backups of your data or restore from previous backups
            </Text>
            <View style={styles.buttonGroup}>
              <Button
                title="Create Backup"
                onPress={handleBackup}
                disabled={loading}
                style={styles.backupButton}
              />
              <Button
                title="Restore Data"
                variant="outline"
                onPress={handleRestore}
                disabled={loading}
                style={styles.restoreButton}
              />
            </View>
          </View>
        </Card>

        <Card title="Data Management" style={styles.card}>
          <View style={styles.section}>
            <Text style={styles.sectionDescription}>
              Manage your app data and storage
            </Text>
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{expenses.length}</Text>
                <Text style={styles.statLabel}>Total Expenses</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{categories.filter(c => c.isActive).length}</Text>
                <Text style={styles.statLabel}>Active Categories</Text>
              </View>
            </View>
            <Button
              title="Clear All Data"
              variant="danger"
              onPress={handleClearAllData}
              disabled={loading}
              style={styles.clearButton}
            />
          </View>
        </Card>

        <Card title="About" style={styles.card}>
          <View style={styles.section}>
            <Text style={styles.aboutText}>
              Personal Expense Tracker v1.0{'\n'}
              Built with React Native & Expo{'\n\n'}
              Track your daily expenses with ease and get insights into your spending patterns.
            </Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  card: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  section: {
    paddingTop: SPACING.sm,
  },
  sectionDescription: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  buttonGroup: {
    gap: SPACING.sm,
  },
  exportButton: {
    marginBottom: SPACING.xs,
  },
  backupButton: {
    marginBottom: SPACING.xs,
  },
  restoreButton: {
    marginBottom: SPACING.xs,
  },
  clearButton: {
    marginTop: SPACING.md,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.background,
    borderRadius: SPACING.sm,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  statLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  aboutText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    lineHeight: 24,
  },
});
