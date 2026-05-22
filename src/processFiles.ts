import { ERROR_MESSAGES } from './constants'
import type { AcceptPreset, UploadZoneFile, UploadZoneValidator } from './types'
import { createFileId, getFileCategory, isImageFile, validateFile } from './validation'

function toUploadZoneFile(file: File): UploadZoneFile {
  const entry: UploadZoneFile = {
    id: createFileId(),
    file,
    category: getFileCategory(file),
  }
  if (isImageFile(file)) {
    entry.previewUrl = URL.createObjectURL(file)
  }
  return entry
}

export interface ProcessFilesOptions {
  multiple?: boolean
  maxFiles?: number
  maxSize?: number
  accept?: string
  acceptPresets?: AcceptPreset[]
  validator?: UploadZoneValidator
  existing?: UploadZoneFile[]
}

export interface ProcessFilesResult {
  files: UploadZoneFile[]
  error: string | null
}

export function processIncomingFiles(
  incoming: FileList | File[],
  options: ProcessFilesOptions,
): ProcessFilesResult {
  const {
    multiple = false,
    maxFiles = multiple ? 10 : 1,
    maxSize,
    accept,
    acceptPresets,
    validator,
    existing = [],
  } = options

  const list = Array.from(incoming)
  if (list.length === 0) return { files: existing, error: null }

  const validationOpts = { maxSize, accept, acceptPresets, validator }
  const validEntries: UploadZoneFile[] = []
  let firstError: string | null = null

  for (const file of list) {
    const err = validateFile(file, validationOpts)
    if (err) {
      firstError ??= err
      continue
    }
    validEntries.push(toUploadZoneFile(file))
  }

  if (validEntries.length === 0) {
    return { files: existing, error: firstError ?? ERROR_MESSAGES.INVALID_TYPE }
  }

  let merged: UploadZoneFile[]
  if (multiple) {
    merged = [...existing, ...validEntries]
    if (merged.length > maxFiles) {
      merged = merged.slice(0, maxFiles)
      return {
        files: merged,
        error: ERROR_MESSAGES.MAX_FILES.replace('{max}', String(maxFiles)),
      }
    }
  } else {
    existing.forEach((f) => {
      if (f.previewUrl) URL.revokeObjectURL(f.previewUrl)
    })
    merged = [validEntries[0]]
  }

  return { files: merged, error: null }
}
