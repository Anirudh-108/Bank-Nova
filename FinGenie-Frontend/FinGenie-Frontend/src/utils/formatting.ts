/**
 * Utility functions for formatting currency and numbers
 */

/**
 * Format a number as Indian Rupee currency with proper decimal places and commas
 * @param amount - The amount to format
 * @param showCurrency - Whether to show the ₹ symbol (default: true)
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number | string, showCurrency: boolean = true): string {
  // Handle null, undefined, or empty values
  if (amount === null || amount === undefined || amount === '') {
    return showCurrency ? '₹0.00' : '0.00';
  }

  // Convert to number if it's a string
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  // Check if it's a valid number
  if (isNaN(numAmount)) {
    return showCurrency ? '₹0.00' : '0.00';
  }

  // Format with Indian locale, always showing 2 decimal places
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numAmount);

  return showCurrency ? `₹${formatted}` : formatted;
}

/**
 * Format a number with commas and 2 decimal places (without currency symbol)
 * @param amount - The amount to format
 * @returns Formatted number string
 */
export function formatNumber(amount: number | string): string {
  return formatCurrency(amount, false);
}

/**
 * Format a percentage with up to 2 decimal places
 * @param percentage - The percentage to format
 * @returns Formatted percentage string
 */
export function formatPercentage(percentage: number | string): string {
  if (percentage === null || percentage === undefined || percentage === '') {
    return '0.00%';
  }

  const numPercentage = typeof percentage === 'string' ? parseFloat(percentage) : percentage;
  
  if (isNaN(numPercentage)) {
    return '0.00%';
  }

  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numPercentage) + '%';
}
