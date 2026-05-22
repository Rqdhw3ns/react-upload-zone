import type { AcceptPreset } from './types'

export const DEFAULT_MAX_SIZE = 10 * 1024 * 1024 // 10 MB

export const ACCEPT_PRESET_MAP: Record<AcceptPreset, { accept: string; extensions: string[]; mimeTypes: string[] }> = {
  csv: {
    accept: '.csv,text/csv',
    extensions: ['.csv'],
    mimeTypes: ['text/csv', 'application/csv', 'text/comma-separated-values'],
  },
  xls: {
    accept: '.xls,application/vnd.ms-excel',
    extensions: ['.xls'],
    mimeTypes: ['application/vnd.ms-excel'],
  },
  xlsx: {
    accept: '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extensions: ['.xlsx'],
    mimeTypes: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  },
  pdf: {
    accept: '.pdf,application/pdf',
    extensions: ['.pdf'],
    mimeTypes: ['application/pdf'],
  },
  images: {
    accept: 'image/*,.png,.jpg,.jpeg,.gif,.webp,.svg',
    extensions: ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.bmp'],
    mimeTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml', 'image/bmp'],
  },
  documents: {
    accept: '.pdf,.doc,.docx,.txt',
    extensions: ['.pdf', '.doc', '.docx', '.txt'],
    mimeTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ],
  },
  spreadsheets: {
    accept: '.csv,.xls,.xlsx,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extensions: ['.csv', '.xls', '.xlsx'],
    mimeTypes: [
      'text/csv',
      'application/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ],
  },
}

export const DEFAULT_LABELS = {
  title: 'Drag & drop files here',
  subtitle: 'or click to browse',
  browse: 'Browse files',
  dragActive: 'Drop files here',
  maxSizeHint: 'Max size: {size}',
  formatsHint: 'Accepted: {formats}',
}

export const ERROR_MESSAGES = {
  FILE_TOO_LARGE: 'File exceeds maximum size ({max})',
  INVALID_TYPE: 'File type not accepted',
  MAX_FILES: 'Maximum {max} file(s) allowed',
  REQUIRED: 'Please select a file',
  CUSTOM: 'File validation failed',
}
