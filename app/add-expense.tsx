import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/src/components/common/Button';
import { CategoryPicker } from '@/src/components/forms/CategoryPicker';
import { DatePicker } from '@/src/components/forms/DatePicker';
import { InputField } from '@/src/components/forms/InputField';
import { COLORS, SPACING, TYPOGRAPHY } from '@/src/constants/theme';
import { useCategoryStore } from '@/src/store/categoryStore';
import { useExpenseStore } from '@/src/store/expenseStore';
import { Category } from '@/src/types';
import { sanitizeAmount } from '@/src/utils/formatters';
import { validateCategory, validateExpenseAmount, validateExpenseTitle } from '@/src/utils/validation';

export default function AddExpenseScreen() {
  const router = useRouter();
  const addExpense = useExpenseStore((state) => state.addExpense);
  const categories = useCategoryStore((state) => state.categories);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | undefined>();
  const [date, setDate] = useState(new Date());
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    const titleValidation = validateExpenseTitle(title);
    if (!titleValidation.isValid) {
      newErrors.title = titleValidation.error!;
    }

    const amountValidation = validateExpenseAmount(amount);
    if (!amountValidation.isValid) {
      newErrors.amount = amountValidation.error!;
    }

    const categoryValidation = validateCategory(selectedCategory?.id || '');
    if (!categoryValidation.isValid) {
      newErrors.category = categoryValidation.error!;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      await addExpense({
        title: title.trim(),
        amount: parseFloat(amount),
        category: selectedCategory!.id,
        date: date.toISOString().split('T')[0], // Format as YYYY-MM-DD
        notes: notes.trim(),
      });

      Alert.alert('Success', 'Expense added successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to add expense. Please try again.');
      console.error('Add Expense Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  const handleAmountChange = (text: string) => {
    const sanitized = sanitizeAmount(text);
    setAmount(sanitized);
    
    // Clear amount error when user starts typing
    if (errors.amount) {
      setErrors(prev => ({ ...prev, amount: '' }));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Add New Expense</Text>
          <Text style={styles.subtitle}>Enter your expense details</Text>
        </View>

        <View style={styles.form}>
          <InputField
            label="Title *"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (errors.title) {
                setErrors(prev => ({ ...prev, title: '' }));
              }
            }}
            placeholder="e.g., Coffee, Lunch, Gas"
            error={errors.title}
          />

          <InputField
            label="Amount *"
            value={amount}
            onChangeText={handleAmountChange}
            placeholder="0.00"
            keyboardType="numeric"
            error={errors.amount}
          />

          <CategoryPicker
            label="Category *"
            selectedCategory={selectedCategory}
            categories={categories}
            onSelectCategory={(category) => {
              setSelectedCategory(category);
              if (errors.category) {
                setErrors(prev => ({ ...prev, category: '' }));
              }
            }}
            error={errors.category}
          />

          <DatePicker
            label="Date *"
            value={date}
            onDateChange={setDate}
          />

          <InputField
            label="Notes (Optional)"
            value={notes}
            onChangeText={setNotes}
            placeholder="Add any additional notes..."
            multiline
          />
        </View>
      </ScrollView>

      <View style={styles.buttonContainer}>
        <Button
          title="Cancel"
          variant="outline"
          onPress={handleCancel}
          style={styles.cancelButton}
        />
        <Button
          title={loading ? "Saving..." : "Save Expense"}
          onPress={handleSave}
          disabled={loading}
          style={styles.saveButton}
        />
      </View>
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
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  form: {
    paddingHorizontal: SPACING.lg,
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  cancelButton: {
    flex: 1,
  },
  saveButton: {
    flex: 2,
  },
});
