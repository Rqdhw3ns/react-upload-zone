import type { ChangeEvent, CSSProperties, DragEvent, ReactNode, RefObject } from 'react'

export type UploadZoneTheme = 'light' | 'dark' | 'auto'

export type FileCategory = 'image' | 'document' | 'spreadsheet' | 'archive' | 'other'

/** Preset accept groups for CSV, Excel, PDF, images, etc. */
export type AcceptPreset =
  | 'csv'
  | 'xls'
  | 'xlsx'
  | 'pdf'
  | 'images'
  | 'documents'
  | 'spreadsheets'

export interface UploadZoneFile {
  id: string
  file: File
  previewUrl?: string
  category: FileCategory
  error?: string
  progress?: number
}

export interface UploadZoneIcons {
  upload?: ReactNode
  browse?: ReactNode
  remove?: ReactNode
  file?: ReactNode
  image?: ReactNode
  csv?: ReactNode
  spreadsheet?: ReactNode
  pdf?: ReactNode
  error?: ReactNode
}

export interface UploadZoneLabels {
  title?: string
  subtitle?: string
  browse?: string
  dragActive?: string
  maxSizeHint?: string
  formatsHint?: string
}

export interface UploadZoneValidationResult {
  valid: boolean
  error?: string
}

export type UploadZoneValidator = (file: File) => UploadZoneValidationResult | string | null

export interface UploadZoneProps {
  /** Controlled file list */
  value?: UploadZoneFile[]
  /** Default files (uncontrolled) */
  defaultValue?: File[]
  onChange?: (files: UploadZoneFile[]) => void
  onFilesSelected?: (files: File[]) => void
  onError?: (message: string) => void
  onRemove?: (file: UploadZoneFile) => void

  /** Allow multiple files */
  multiple?: boolean
  /** Max number of files (when multiple) */
  maxFiles?: number
  /** Max file size in bytes */
  maxSize?: number
  /** HTML accept attribute, e.g. ".csv,.pdf" */
  accept?: string
  /** Preset format groups — merged with `accept` */
  acceptPresets?: AcceptPreset[]
  /** Custom validator per file */
  validator?: UploadZoneValidator

  /** External error message */
  error?: string | null
  disabled?: boolean

  theme?: UploadZoneTheme
  className?: string
  style?: CSSProperties
  dropzoneClassName?: string
  previewClassName?: string

  id?: string
  name?: string

  labels?: UploadZoneLabels
  icons?: UploadZoneIcons

  /** Show image thumbnails */
  showImagePreview?: boolean
  /** Show upload progress bars (0–100 per file) */
  showProgress?: boolean
  /** Controlled progress map: fileId → percent */
  progress?: Record<string, number>

  /**
   * Async upload handler — reports progress via callback.
   * When provided, progress UI is shown automatically.
   */
  onUpload?: (
    file: File,
    reportProgress: (percent: number) => void,
  ) => Promise<void>

  /** Custom render for each file row */
  renderFile?: (file: UploadZoneFile, onRemove: () => void) => ReactNode

  /** Hide built-in file list (use renderFile or external UI) */
  hideFileList?: boolean

  /** Accessible label for the drop zone */
  'aria-label'?: string
}

export interface UseUploadZoneOptions {
  multiple?: boolean
  maxFiles?: number
  maxSize?: number
  accept?: string
  acceptPresets?: AcceptPreset[]
  validator?: UploadZoneValidator
  onChange?: (files: UploadZoneFile[]) => void
  onError?: (message: string) => void
}

export interface UseUploadZoneReturn {
  files: UploadZoneFile[]
  error: string | null
  isDragOver: boolean
  setError: (error: string | null) => void
  addFiles: (incoming: FileList | File[]) => void
  removeFile: (id: string) => void
  clearFiles: () => void
  setProgress: (fileId: string, percent: number) => void
  dragHandlers: {
    onDragOver: (e: DragEvent) => void
    onDragLeave: (e: DragEvent) => void
    onDrop: (e: DragEvent) => void
  }
  inputProps: {
    type: 'file'
    multiple?: boolean
    accept?: string
    onChange: (e: ChangeEvent<HTMLInputElement>) => void
  }
  openFilePicker: () => void
  inputRef: RefObject<HTMLInputElement | null>
}
