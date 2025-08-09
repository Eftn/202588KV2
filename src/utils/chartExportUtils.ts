import { ExportData } from '../services/exportService';

/**
 * Utility functions for exporting chart data
 */

interface ChartDataPoint {
  label: string;
  value?: number;
  [key: string]: any;
}

interface ChartExportConfig {
  title: string;
  type: 'line' | 'bar' | 'pie' | 'area' | 'scatter' | 'heatmap';
  data: any;
  filename?: string;
  includeMetadata?: boolean;
}

/**
 * Extract data from Chart.js chart instance
 */
export const extractChartJsData = (chartInstance: any): ChartDataPoint[] => {
  if (!chartInstance || !chartInstance.data) return [];
  
  const { labels, datasets } = chartInstance.data;
  const dataPoints: ChartDataPoint[] = [];
  
  labels?.forEach((label: string, index: number) => {
    const point: ChartDataPoint = { label };
    datasets?.forEach((dataset: any) => {
      point[dataset.label || 'Value'] = dataset.data[index];
    });
    dataPoints.push(point);
  });
  
  return dataPoints;
};

/**
 * Extract data from Recharts data prop
 */
export const extractRechartsData = (data: any[]): ChartDataPoint[] => {
  if (!Array.isArray(data)) return [];
  
  return data.map(item => {
    const { name, ...values } = item;
    return {
      label: name || item.label || '',
      ...values
    };
  });
};

/**
 * Convert chart data to export format
 */
export const prepareChartExportData = (config: ChartExportConfig): ExportData => {
  const { title, type, data } = config;
  
  let dataPoints: ChartDataPoint[] = [];
  let headers: string[] = [];
  let rows: any[][] = [];
  
  // Handle different data formats
  if (Array.isArray(data)) {
    dataPoints = data;
  } else if (data.labels && data.datasets) {
    // Chart.js format
    dataPoints = extractChartJsData({ data });
  } else if (data.data) {
    // Recharts format
    dataPoints = extractRechartsData(data.data);
  }
  
  // Generate headers and rows
  if (dataPoints.length > 0) {
    const firstPoint = dataPoints[0];
    headers = Object.keys(firstPoint).map(key => 
      key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1').trim()
    );
    
    rows = dataPoints.map(point => 
      Object.values(point).map(value => 
        typeof value === 'number' ? value.toFixed(2) : value
      )
    );
  }
  
  return {
    title,
    headers,
    rows,
    metadata: config.includeMetadata ? {
      generatedBy: 'ClaimIQ Analytics',
      generatedAt: new Date(),
      filters: {
        chartType: type,
        dataPoints: dataPoints.length
      }
    } : undefined
  };
};

/**
 * Format heatmap data for export
 */
export const prepareHeatmapExportData = (
  states: string[],
  payers: string[],
  data: Array<{ state: string; payer: string; denialRate: number; volume?: number; topReason?: string }>
): ExportData => {
  const headers = ['State', 'Payer', 'Denial Rate (%)', 'Volume', 'Top Reason'];
  const rows = data.map(d => [
    d.state,
    d.payer,
    Math.round(d.denialRate),
    d.volume || 'N/A',
    d.topReason || 'N/A'
  ]);
  
  return {
    title: 'Denial Rate Heatmap',
    headers,
    rows,
    metadata: {
      generatedBy: 'ClaimIQ Analytics',
      generatedAt: new Date(),
      filters: {
        states: states.length,
        payers: payers.length,
        totalCells: data.length
      }
    }
  };
};

/**
 * Format time series data for export
 */
export const prepareTimeSeriesExportData = (
  title: string,
  data: Array<{ date: string; [key: string]: any }>
): ExportData => {
  if (!data || data.length === 0) {
    return {
      title,
      headers: ['Date', 'Value'],
      rows: []
    };
  }
  
  const firstItem = data[0];
  const valueKeys = Object.keys(firstItem).filter(key => key !== 'date');
  const headers = ['Date', ...valueKeys.map(key => 
    key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1').trim()
  )];
  
  const rows = data.map(item => {
    const row = [item.date];
    valueKeys.forEach(key => {
      const value = item[key];
      row.push(typeof value === 'number' ? value.toFixed(2) : value);
    });
    return row;
  });
  
  return {
    title,
    headers,
    rows,
    metadata: {
      generatedBy: 'ClaimIQ Analytics',
      generatedAt: new Date(),
      filters: {
        dateRange: `${data[0].date} - ${data[data.length - 1].date}`,
        dataPoints: data.length
      }
    }
  };
};

/**
 * Format pie/donut chart data for export
 */
export const preparePieChartExportData = (
  title: string,
  data: Array<{ name: string; value: number; percentage?: number }>
): ExportData => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  const headers = ['Category', 'Value', 'Percentage'];
  const rows = data.map(item => [
    item.name,
    item.value.toFixed(2),
    item.percentage ? `${item.percentage.toFixed(1)}%` : `${((item.value / total) * 100).toFixed(1)}%`
  ]);
  
  return {
    title,
    headers,
    rows,
    metadata: {
      generatedBy: 'ClaimIQ Analytics',
      generatedAt: new Date(),
      filters: {
        totalValue: total.toFixed(2),
        categories: data.length
      }
    }
  };
};

/**
 * Generic chart data formatter
 */
export const formatChartDataForExport = (
  title: string,
  chartType: string,
  data: any
): ExportData => {
  // Try to intelligently format based on data structure
  if (Array.isArray(data)) {
    if (data.length > 0) {
      const firstItem = data[0];
      
      // Check if it's time series data
      if (firstItem.date || firstItem.time || firstItem.timestamp) {
        return prepareTimeSeriesExportData(title, data);
      }
      
      // Check if it's pie chart data
      if (firstItem.name && firstItem.value && data.every((item: any) => item.name && typeof item.value === 'number')) {
        return preparePieChartExportData(title, data);
      }
      
      // Generic array data
      const headers = Object.keys(firstItem).map(key => 
        key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1').trim()
      );
      
      const rows = data.map(item => 
        Object.values(item).map(value => 
          typeof value === 'number' ? value.toFixed(2) : value
        )
      );
      
      return {
        title,
        headers,
        rows,
        metadata: {
          generatedBy: 'ClaimIQ Analytics',
          generatedAt: new Date(),
          filters: {
            chartType,
            dataPoints: data.length
          }
        }
      };
    }
  }
  
  // Fallback for unknown data structures
  return {
    title,
    headers: ['Data'],
    rows: [[JSON.stringify(data)]],
    metadata: {
      generatedBy: 'ClaimIQ Analytics',
      generatedAt: new Date(),
      filters: {
        chartType,
        dataFormat: 'raw'
      }
    }
  };
};

/**
 * Get filename with timestamp
 */
export const getExportFilename = (baseName: string): string => {
  const timestamp = new Date().toISOString().split('T')[0];
  return `${baseName.toLowerCase().replace(/\s+/g, '_')}_${timestamp}`;
};