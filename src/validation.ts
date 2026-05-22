import { ACCEPT_PRESET_MAP, DEFAULT_MAX_SIZE, ERROR_MESSAGES } from './constants'
import type { AcceptPreset, FileCategory, UploadZoneValidator } from './types'

export function resolveAcceptString(accept?: string, presets?: AcceptPreset[]): string {
  const parts: string[] = []
  if (accept?.trim()) parts.push(accept.trim())
  if (presets?.length) {
    for (const preset of presets) {
      parts.push(ACCEPT_PRESET_MAP[preset].accept)
    }
  }
  return [...new Set(parts.join(',').split(',').map((s) => s.trim()).filter(Boolean))].join(',')
}

export function getAllowedExtensions(accept?: string, presets?: AcceptPreset[]): string[] {
  const extensions = new Set<string>()
  if (accept) {
    accept.split(',').forEach((part) => {
      const trimmed = part.trim()
      if (trimmed.startsWith('.')) extensions.add(trimmed.toLowerCase())
    })
  }
  if (presets?.length) {
    for (const preset of presets) {
      ACCEPT_PRESET_MAP[preset].extensions.forEach((ext) => extensions.add(ext))
    }
  }
  return [...extensions]
}

export function getAllowedMimeTypes(accept?: string, presets?: AcceptPreset[]): string[] {
  const mimes = new Set<string>()
  if (accept) {
    accept.split(',').forEach((part) => {
      const trimmed = part.trim()
      if (!trimmed.startsWith('.') && trimmed.includes('/')) mimes.add(trimmed.toLowerCase())
      if (trimmed === 'image/*') {
        ACCEPT_PRESET_MAP.images.mimeTypes.forEach((m) => mimes.add(m))
      }
    })
  }
  if (presets?.length) {
    for (const preset of presets) {
      ACCEPT_PRESET_MAP[preset].mimeTypes.forEach((m) => mimes.add(m))
    }
  }
  return [...mimes]
}

export function getFileExtension(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot >= 0 ? name.slice(dot).toLowerCase() : ''
}

export function getFileCategory(file: File): FileCategory {
  const ext = getFileExtension(file.name)
  const type = file.type.toLowerCase()

  if (type.startsWith('image/') || ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.bmp'].includes(ext)) {
    return 'image'
  }
  if (['.csv', '.xls', '.xlsx'].includes(ext) || type.includes('spreadsheet') || type.includes('csv') || type.includes('excel')) {
    return 'spreadsheet'
  }
  if (ext === '.pdf' || type === 'application/pdf') return 'document'
  if (['.zip', '.rar', '.7z'].includes(ext)) return 'archive'
  return 'other'
}

export function isImageFile(file: File): boolean {
  return getFileCategory(file) === 'image'
}

function matchesWildcardMime(mime: string, pattern: string): boolean {
  if (!pattern.endsWith('/*')) return mime === pattern
  const prefix = pattern.slice(0, -1)
  return mime.startsWith(prefix)
}

export function validateFileType(
  file: File,
  accept?: string,
  presets?: AcceptPreset[],
): string | null {
  const extensions = getAllowedExtensions(accept, presets)
  const mimeTypes = getAllowedMimeTypes(accept, presets)

  if (extensions.length === 0 && mimeTypes.length === 0) return null

  const ext = getFileExtension(file.name)
  const mime = file.type.toLowerCase()

  if (extensions.length > 0 && extensions.includes(ext)) return null
  if (mimeTypes.length > 0) {
    if (mimeTypes.some((m) => matchesWildcardMime(mime, m) || mime === m)) return null
    if (!mime && extensions.length > 0) {
      return ERROR_MESSAGES.INVALID_TYPE
    }
  }

  if (extensions.length > 0 || mimeTypes.length > 0) {
    return ERROR_MESSAGES.INVALID_TYPE
  }

  return null
}

export function validateFileSize(file: File, maxSize: number): string | null {
  if (file.size > maxSize) {
    return ERROR_MESSAGES.FILE_TOO_LARGE.replace('{max}', formatSizeForError(maxSize))
  }
  return null
}

function formatSizeForError(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(0)} MB`
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${bytes} B`
}

export function runValidator(file: File, validator?: UploadZoneValidator): string | null {
  if (!validator) return null
  const result = validator(file)
  if (result === null) return null
  if (typeof result === 'string') return result
  if (!result.valid) return result.error ?? ERROR_MESSAGES.CUSTOM
  return null
}

export function validateFile(
  file: File,
  options: {
    maxSize?: number
    accept?: string
    acceptPresets?: AcceptPreset[]
    validator?: UploadZoneValidator
  },
): string | null {
  const maxSize = options.maxSize ?? DEFAULT_MAX_SIZE

  const sizeError = validateFileSize(file, maxSize)
  if (sizeError) return sizeError

  const typeError = validateFileType(file, options.accept, options.acceptPresets)
  if (typeError) return typeError

  const customError = runValidator(file, options.validator)
  if (customError) return customError

  return null
}

export function createFileId(): string {
  return `uz-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function formatAcceptHint(accept?: string, presets?: AcceptPreset[]): string {
  const extensions = getAllowedExtensions(accept, presets)
  if (extensions.length > 0) return extensions.join(', ')
  if (presets?.length) return presets.join(', ')
  return 'all files'
}
