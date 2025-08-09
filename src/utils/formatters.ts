/**
 * Format bytes to human readable format
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Format duration in milliseconds to human readable format
 */
export function formatDuration(ms: number): string {
  if (ms < 0) return '0ms';
  
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}d`;
  if (hours > 0) return `${hours}h`;
  if (minutes > 0) return `${minutes}m`;
  if (seconds > 0) return `${seconds}s`;
  return `${ms}ms`;
}

/**
 * Format date to relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: Date | number): string {
  const now = Date.now();
  const timestamp = date instanceof Date ? date.getTime() : date;
  const diff = now - timestamp;
  
  if (diff < 0) return 'in the future';
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);
  
  if (years > 0) return `${years} year${years > 1 ? 's' : ''} ago`;
  if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`;
  if (weeks > 0) return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  if (seconds > 0) return `${seconds} second${seconds > 1 ? 's' : ''} ago`;
  return 'just now';
}

/**
 * Format number with commas
 */
export function formatNumber(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

/**
 * Format currency
 */
export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format date to standard format
 */
export function formatDate(date: Date | string | number, format: 'short' | 'long' | 'iso' = 'short'): string {
  const d = new Date(date);
  
  if (isNaN(d.getTime())) {
    return 'Invalid Date';
  }
  
  switch (format) {
    case 'iso':
      return d.toISOString();
    case 'long':
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    case 'short':
    default:
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
  }
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number, suffix: string = '...'): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - suffix.length) + suffix;
}

/**
 * Format file size
 */
export function formatFileSize(bytes: number): string {
  return formatBytes(bytes);
}

/**
 * Format phone number
 */
export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
  
  if (match) {
    return `(${match[1]}) ${match[2]}-${match[3]}`;
  }
  
  return phone;
}

/**
 * Format SSN (masked)
 */
export function formatSSN(ssn: string, masked: boolean = true): string {
  const cleaned = ssn.replace(/\D/g, '');
  
  if (cleaned.length !== 9) return ssn;
  
  if (masked) {
    return `***-**-${cleaned.slice(-4)}`;
  }
  
  return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 5)}-${cleaned.slice(5)}`;
}

/**
 * Format credit card number (masked)
 */
export function formatCreditCard(cardNumber: string, masked: boolean = true): string {
  const cleaned = cardNumber.replace(/\D/g, '');
  
  if (cleaned.length < 12) return cardNumber;
  
  if (masked) {
    const last4 = cleaned.slice(-4);
    return `**** **** **** ${last4}`;
  }
  
  // Format as groups of 4
  return cleaned.match(/.{1,4}/g)?.join(' ') || cardNumber;
}

/**
 * Format claim ID
 */
export function formatClaimId(id: string): string {
  // Format as CLM-XXXX-XXXX-XXXX
  const cleaned = id.replace(/[^A-Z0-9]/gi, '').toUpperCase();
  
  if (cleaned.length <= 3) return cleaned;
  
  const parts = [];
  parts.push('CLM');
  
  const remaining = cleaned.slice(cleaned.startsWith('CLM') ? 3 : 0);
  const chunks = remaining.match(/.{1,4}/g) || [];
  
  return [...parts, ...chunks].join('-');
}

/**
 * Format provider NPI
 */
export function formatNPI(npi: string): string {
  const cleaned = npi.replace(/\D/g, '');
  
  if (cleaned.length !== 10) return npi;
  
  return `${cleaned.slice(0, 2)}-${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
}

/**
 * Format time duration in seconds to HH:MM:SS
 */
export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  const parts = [];
  
  if (hours > 0) {
    parts.push(hours.toString().padStart(2, '0'));
  }
  
  parts.push(minutes.toString().padStart(2, '0'));
  parts.push(secs.toString().padStart(2, '0'));
  
  return parts.join(':');
}

/**
 * Format boolean value to Yes/No
 */
export function formatBoolean(value: boolean | null | undefined, trueText: string = 'Yes', falseText: string = 'No', nullText: string = 'N/A'): string {
  if (value === null || value === undefined) return nullText;
  return value ? trueText : falseText;
}

/**
 * Format status with color coding
 */
export function formatStatus(status: string): { text: string; color: string } {
  const statusMap: Record<string, { text: string; color: string }> = {
    pending: { text: 'Pending', color: '#FFC107' },
    processing: { text: 'Processing', color: '#2196F3' },
    approved: { text: 'Approved', color: '#4CAF50' },
    denied: { text: 'Denied', color: '#F44336' },
    appealed: { text: 'Appealed', color: '#FF9800' },
    completed: { text: 'Completed', color: '#4CAF50' },
    error: { text: 'Error', color: '#F44336' },
    cancelled: { text: 'Cancelled', color: '#9E9E9E' }
  };
  
  const normalized = status.toLowerCase();
  return statusMap[normalized] || { text: status, color: '#757575' };
}