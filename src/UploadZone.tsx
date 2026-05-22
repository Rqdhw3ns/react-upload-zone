import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'

import { FileList } from './components/FileList'
import { IconError, IconUpload } from './components/DefaultIcons'
import { DEFAULT_LABELS, DEFAULT_MAX_SIZE } from './constants'
import { formatBytes } from './formatBytes'
import { processIncomingFiles } from './processFiles'
import type { UploadZoneFile, UploadZoneProps } from './types'
import { formatAcceptHint, resolveAcceptString } from './validation'

function stopPropagation(e: React.MouseEvent) {
  e.stopPropagation()
}

export function UploadZone({
  value,
  defaultValue,
  onChange,
  onFilesSelected,
  onError,
  onRemove,
  multiple = false,
  maxFiles = multiple ? 10 : 1,
  maxSize = DEFAULT_MAX_SIZE,
  accept,
  acceptPresets,
  validator,
  error: externalError,
  disabled = false,
  theme = 'light',
  className = '',
  style,
  dropzoneClassName = '',
  previewClassName = '',
  id: idProp,
  name,
  labels: labelsProp,
  icons,
  showImagePreview = true,
  showProgress: showProgressProp,
  progress: controlledProgress,
  onUpload,
  renderFile,
  hideFileList = false,
  'aria-label': ariaLabel,
}: UploadZoneProps) {
  const generatedId = useId()
  const inputId = idProp ?? `ruz-input-${generatedId.replace(/:/g, '')}`
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const isControlled = value !== undefined

  const [internalFiles, setInternalFiles] = useState<UploadZoneFile[]>([])
  const [internalError, setInternalError] = useState<string | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const uploadInFlight = useRef(new Set<string>())
  const initialized = useRef(false)

  const zoneOptions = useMemo(
    () => ({
      multiple,
      maxFiles,
      maxSize,
      accept,
      acceptPresets,
      validator,
    }),
    [multiple, maxFiles, maxSize, accept, acceptPresets, validator],
  )

  const displayFiles = isControlled ? value : internalFiles
  const displayError = externalError ?? internalError

  const resolvedAccept = resolveAcceptString(accept, acceptPresets)
  const showProgress = showProgressProp ?? Boolean(onUpload)

  const updateProgress = useCallback(
    (fileId: string, percent: number) => {
      const updater = (list: UploadZoneFile[]) =>
        list.map((f) =>
          f.id === fileId ? { ...f, progress: Math.min(100, Math.max(0, percent)) } : f,
        )
      if (isControlled && value) onChange?.(updater(value))
      else setInternalFiles((prev) => updater(prev))
    },
    [isControlled, value, onChange],
  )

  const runUploads = useCallback(
    async (entries: UploadZoneFile[]) => {
      if (!onUpload) return
      for (const entry of entries) {
        if (uploadInFlight.current.has(entry.id)) continue
        uploadInFlight.current.add(entry.id)
        try {
          await onUpload(entry.file, (percent) => updateProgress(entry.id, percent))
          updateProgress(entry.id, 100)
        } catch {
          const msg = `Failed to upload ${entry.file.name}`
          setInternalError(msg)
          onError?.(msg)
        } finally {
          uploadInFlight.current.delete(entry.id)
        }
      }
    },
    [onUpload, onError, updateProgress],
  )

  const applyFiles = useCallback(
    (next: UploadZoneFile[], error: string | null) => {
      if (!isControlled) setInternalFiles(next)
      onChange?.(next)
      setInternalError(error)
      if (error) onError?.(error)
    },
    [isControlled, onChange, onError],
  )

  const ingestFiles = useCallback(
    (incoming: FileList | File[]) => {
      const prevCount = displayFiles.length
      const result = processIncomingFiles(incoming, {
        ...zoneOptions,
        existing: displayFiles,
      })
      applyFiles(result.files, result.error)
      if (result.error) return
      const added = result.files.slice(prevCount)
      if (added.length) {
        onFilesSelected?.(added.map((f) => f.file))
        if (onUpload) void runUploads(added)
      }
    },
    [displayFiles, zoneOptions, applyFiles, onFilesSelected, onUpload, runUploads],
  )

  useEffect(() => {
    if (initialized.current || !defaultValue?.length) return
    initialized.current = true
    const result = processIncomingFiles(defaultValue, zoneOptions)
    if (!isControlled) setInternalFiles(result.files)
    onChange?.(result.files)
    if (result.error) {
      setInternalError(result.error)
      onError?.(result.error)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (!disabled) setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    if (disabled || !e.dataTransfer.files?.length) return
    ingestFiles(e.dataTransfer.files)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) ingestFiles(e.target.files)
    e.target.value = ''
  }

  const handleRemove = (fileId: string) => {
    const file = displayFiles.find((f) => f.id === fileId)
    if (file) {
      if (file.previewUrl) URL.revokeObjectURL(file.previewUrl)
      onRemove?.(file)
    }
    const next = displayFiles.filter((f) => f.id !== fileId)
    applyFiles(next, null)
  }

  const progressMap = useMemo(() => {
    const map: Record<string, number> = { ...controlledProgress }
    displayFiles.forEach((f) => {
      if (f.progress !== undefined) map[f.id] = f.progress
    })
    return map
  }, [controlledProgress, displayFiles])

  const themeClass =
    theme === 'dark' ? 'ruz--dark' : theme === 'auto' ? 'ruz--auto' : 'ruz--light'

  const dropzoneClasses = [
    'ruz-dropzone',
    isDragOver ? 'ruz-dropzone--active' : '',
    displayError ? 'ruz-dropzone--error' : '',
    disabled ? 'ruz-dropzone--disabled' : '',
    dropzoneClassName,
  ]
    .filter(Boolean)
    .join(' ')

  const formatsHint = labels.formatsHint?.replace(
    '{formats}',
    formatAcceptHint(accept, acceptPresets),
  )
  const maxSizeHint = labels.maxSizeHint?.replace('{size}', formatBytes(maxSize))

  return (
    <div
      className={`ruz-root ${themeClass} ${className}`.trim()}
      style={style}
      data-theme={theme}
    >
      {displayError && (
        <div className='ruz-error-banner' role='alert'>
          {icons?.error ?? <IconError width={18} height={18} />}
          <span>{displayError}</span>
        </div>
      )}

      <div
        className={dropzoneClasses}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        role='button'
        tabIndex={disabled ? -1 : 0}
        aria-label={ariaLabel ?? labels.title}
        aria-disabled={disabled}
        onKeyDown={(e) => {
          if (disabled) return
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
      >
        <div className='ruz-dropzone-icon ruz-animate-bounce'>
          {icons?.upload ?? <IconUpload width={32} height={32} />}
        </div>
        <p className='ruz-title'>{isDragOver ? labels.dragActive : labels.title}</p>
        <p className='ruz-subtitle'>{labels.subtitle}</p>
        {(formatsHint || maxSizeHint) && (
          <p className='ruz-hints'>
            {formatsHint}
            {formatsHint && maxSizeHint ? ' · ' : ''}
            {maxSizeHint}
          </p>
        )}
        <label htmlFor={inputId} className='ruz-browse-btn' onClick={stopPropagation}>
          {icons?.browse ?? labels.browse}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          name={name}
          type='file'
          className='ruz-input-hidden'
          disabled={disabled}
          multiple={multiple || undefined}
          accept={resolvedAccept || undefined}
          onChange={handleInputChange}
        />
      </div>

      {!hideFileList && displayFiles.length > 0 && (
        <FileList
          files={displayFiles}
          showImagePreview={showImagePreview}
          showProgress={showProgress}
          progress={progressMap}
          icons={icons}
          onRemove={handleRemove}
          disabled={disabled}
          className={previewClassName}
          renderFile={renderFile}
        />
      )}
    </div>
  )
}
