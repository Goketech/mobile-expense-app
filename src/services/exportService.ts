// Export and sharing service
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';
import { Category, Expense } from '../types';
import { formatDate } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';

export const exportToCSV = async (expenses: Expense[], categories: Category[]) => {
  try {
    const getCategoryName = (categoryId: string) => {
      const category = categories.find(c => c.id === categoryId);
      return category ? category.name : 'Unknown';
    };

    const csvHeader = 'Date,Description,Amount,Category,Notes\n';
    
    const csvData = expenses
      .map(expense => {
        const title = expense.title.replace(/"/g, '""'); // Escape quotes
        const categoryName = getCategoryName(expense.category).replace(/"/g, '""'); // Escape quotes
        const notes = (expense.notes || '').replace(/"/g, '""'); // Escape quotes
        return `${formatDate(expense.date)},"${title}",${expense.amount},"${categoryName}","${notes}"`;
      })
      .join('\n');

    const csvContent = csvHeader + csvData;

    if (await Sharing.isAvailableAsync()) {
      // Create a temporary file for sharing
      const fileName = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
      const fileUri = FileSystem.documentDirectory + fileName;
      
      await FileSystem.writeAsStringAsync(fileUri, csvContent);

      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Export Expenses to CSV',
      });

      return { success: true, fileUri };
    } else {
      Alert.alert('Error', 'Sharing is not available on this device');
      return { success: false, error: 'Sharing not available' };
    }
  } catch (error) {
    console.error('CSV Export Error:', error);
    Alert.alert('Error', `Failed to export expenses to CSV: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return { success: false, error };
  }
};

export const exportToPDF = async (expenses: Expense[], categories: Category[]) => {
  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Unknown';
  };

  const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  
  const htmlContent = `
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #333; text-align: center; }
          .summary { background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
          .total { font-weight: bold; background-color: #e8f4f8; }
        </style>
      </head>
      <body>
        <h1>Expense Report</h1>
        <div class="summary">
          <h3>Summary</h3>
          <p><strong>Total Expenses:</strong> ${formatCurrency(totalAmount)}</p>
          <p><strong>Number of Transactions:</strong> ${expenses.length}</p>
          <p><strong>Report Generated:</strong> ${formatDate(new Date(), 'MMM dd, yyyy')}</p>
        </div>
        
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Title</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            ${expenses
              .map(expense => `
                <tr>
                  <td>${formatDate(expense.date, 'MMM dd, yyyy')}</td>
                  <td>${expense.title}</td>
                  <td>${getCategoryName(expense.category)}</td>
                  <td>${formatCurrency(expense.amount)}</td>
                  <td>${expense.notes || '-'}</td>
                </tr>
              `)
              .join('')}
            <tr class="total">
              <td colspan="3"><strong>Total</strong></td>
              <td><strong>${formatCurrency(totalAmount)}</strong></td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  `;

  try {
    const { uri } = await Print.printToFileAsync({ html: htmlContent });
    
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri);
    }
    
    return { success: true, fileUri: uri };
  } catch (error) {
    console.error('Error exporting PDF:', error);
    return { success: false, error };
  }
};

export const backupData = async (expenses: Expense[], categories: Category[]) => {
  try {
    const backupData = {
      expenses,
      categories,
      exportDate: new Date().toISOString(),
      version: '1.0',
    };

    const jsonContent = JSON.stringify(backupData, null, 2);
    
    if (await Sharing.isAvailableAsync()) {
      // Create a temporary file for sharing
      const fileName = `expense_backup_${new Date().toISOString().split('T')[0]}.json`;
      const fileUri = FileSystem.documentDirectory + fileName;
      
      await FileSystem.writeAsStringAsync(fileUri, jsonContent);

      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/json',
        dialogTitle: 'Backup Expense Data',
      });

      return { success: true, fileUri };
    } else {
      Alert.alert('Error', 'Sharing is not available on this device');
      return { success: false, error: 'Sharing not available' };
    }
  } catch (error) {
    console.error('Error creating backup:', error);
    Alert.alert('Error', `Failed to create backup: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return { success: false, error };
  }
};

export const restoreData = async () => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/json',
      copyToCacheDirectory: true,
    });

    if (result.canceled) {
      return { success: false, error: 'Cancelled' };
    }

    const fileContent = await FileSystem.readAsStringAsync(result.assets[0].uri);
    const backupData = JSON.parse(fileContent);

    // Validate backup data structure
    if (!backupData.expenses || !backupData.categories) {
      return { success: false, error: 'Invalid backup file format' };
    }

    return { 
      success: true, 
      data: {
        expenses: backupData.expenses,
        categories: backupData.categories,
      }
    };
  } catch (error) {
    console.error('Error restoring data:', error);
    return { success: false, error };
  }
};
