// Validation utility functions
export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export const validateExpenseTitle = (title: string): ValidationResult => {
  if (!title || title.trim().length === 0) {
    return { isValid: false, error: 'Title is required' };
  }
  if (title.length > 50) {
    return { isValid: false, error: 'Title must be 50 characters or less' };
  }
  return { isValid: true };
};

export const validateExpenseAmount = (amount: string | number): ValidationResult => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  if (isNaN(numAmount) || numAmount <= 0) {
    return { isValid: false, error: 'Amount must be a positive number' };
  }
  
  if (numAmount > 999999.99) {
    return { isValid: false, error: 'Amount cannot exceed $999,999.99' };
  }
  
  // Check for more than 2 decimal places
  const decimalCheck = amount.toString().split('.');
  if (decimalCheck.length > 1 && decimalCheck[1].length > 2) {
    return { isValid: false, error: 'Amount can have at most 2 decimal places' };
  }
  
  return { isValid: true };
};

export const validateCategory = (categoryId: string): ValidationResult => {
  if (!categoryId || categoryId.trim().length === 0) {
    return { isValid: false, error: 'Category is required' };
  }
  return { isValid: true };
};

export const validateDate = (date: string): ValidationResult => {
  if (!date) {
    return { isValid: false, error: 'Date is required' };
  }
  
  const dateObj = new Date(date);
  const now = new Date();
  
  if (isNaN(dateObj.getTime())) {
    return { isValid: false, error: 'Invalid date format' };
  }
  
  if (dateObj > now) {
    return { isValid: false, error: 'Date cannot be in the future' };
  }
  
  return { isValid: true };
};
