import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/src/components/common/Button';
import { Card } from '@/src/components/common/Card';
import { BORDER_RADIUS, COLORS, SPACING, TYPOGRAPHY } from '@/src/constants/theme';
import { useCategoryStore } from '@/src/store/categoryStore';
import { useExpenseStore } from '@/src/store/expenseStore';
import { Category } from '@/src/types';

export default function CategoriesScreen() {
  const router = useRouter();
  const categories = useCategoryStore((state) => state.categories);
  const deleteCategory = useCategoryStore((state) => state.deleteCategory);
  const expenses = useExpenseStore((state) => state.expenses);

  const getCategoryUsageCount = (categoryId: string) => {
    return expenses.filter(expense => expense.category === categoryId).length;
  };

  const handleDeleteCategory = (category: Category) => {
    const usageCount = getCategoryUsageCount(category.id);
    
    if (usageCount > 0) {
      Alert.alert(
        'Cannot Delete Category',
        `This category is used by ${usageCount} expense(s). Please remove or update those expenses first.`,
        [{ text: 'OK' }]
      );
      return;
    }

    if (!category.isCustom) {
      Alert.alert(
        'Cannot Delete Category',
        'Default categories cannot be deleted.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${category.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => deleteCategory(category.id)
        }
      ]
    );
  };

  const renderCategoryItem = ({ item }: { item: Category }) => {
    const usageCount = getCategoryUsageCount(item.id);
    
    return (
      <View style={styles.categoryItem}>
        <View style={styles.categoryLeft}>
          <View style={[styles.categoryIcon, { backgroundColor: item.color }]}>
            <Text style={styles.categoryEmoji}>{item.icon}</Text>
          </View>
          <View style={styles.categoryDetails}>
            <Text style={styles.categoryName}>{item.name}</Text>
            <Text style={styles.categoryInfo}>
              {usageCount} expense{usageCount !== 1 ? 's' : ''} • {item.isCustom ? 'Custom' : 'Default'}
            </Text>
          </View>
        </View>
        
        <View style={styles.categoryRight}>
          {item.isCustom && usageCount === 0 && (
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDeleteCategory(item)}
            >
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const activeCategories = categories.filter(cat => cat.isActive);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Categories</Text>
          <Text style={styles.subtitle}>Manage your expense categories</Text>
        </View>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => router.push('/add-category')}
        >
          <Ionicons name="add" size={24} color={COLORS.surface} />
        </TouchableOpacity>
      </View>

      <Card style={styles.categoriesCard}>
        {activeCategories.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No categories found</Text>
          </View>
        ) : (
          <FlatList
            data={activeCategories}
            keyExtractor={(item) => item.id}
            renderItem={renderCategoryItem}
            showsVerticalScrollIndicator={false}
            style={styles.categoryList}
          />
        )}
      </Card>

      {/* <View style={styles.buttonContainer}>
        <Button
          title="Add Custom Category"
          onPress={() => {
            Alert.alert('Coming Soon', 'Custom category creation will be available in a future update.');
          }}
          style={styles.addButton}
        />
      </View> */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  headerText: {
    flex: 1,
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
  addButton: {
    backgroundColor: COLORS.primary,
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesCard: {
    flex: 1,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  categoryList: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textSecondary,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  categoryEmoji: {
    fontSize: 20,
  },
  categoryDetails: {
    flex: 1,
  },
  categoryName: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontWeight: '500',
  },
  categoryInfo: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  categoryRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: COLORS.error,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  deleteButtonText: {
    color: COLORS.surface,
    fontSize: 12,
    fontWeight: '500',
  },
  buttonContainer: {
    padding: SPACING.lg,
  },
});
