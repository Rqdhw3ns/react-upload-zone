import { useCallback, useEffect, useRef, useState } from 'react'

import { processIncomingFiles } from '../processFiles'
import type { UploadZoneFile, UseUploadZoneOptions, UseUploadZoneReturn } from '../types'
import { resolveAcceptString } from '../validation'

function revokePreview(file: UploadZoneFile): void {
  if (file.previewUrl) URL.revokeObjectURL(file.previewUrl)
}

export function useUploadZone(options: UseUploadZoneOptions = {}): UseUploadZoneReturn {
  const {
    multiple = false,
    maxFiles = multiple ? 10 : 1,
    maxSize,
    accept,
    acceptPresets,
    validator,
    onChange,
    onError,
  } = options

  const inputRef = useRef<HTMLInputElement | null>(null)
  const [files, setFiles] = useState<UploadZoneFile[]>([])
  const [error, setErrorState] = useState<string | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)

  const setError = useCallback(
    (msg: string | null) => {
      setErrorState(msg)
      if (msg) onError?.(msg)
    },
    [onError],
  )

  const applyResult = useCallback(
    (result: ReturnType<typeof processIncomingFiles>) => {
      setFiles(result.files)
      onChange?.(result.files)
      setError(result.error)
    },
    [onChange, setError],
  )

  const addFiles = useCallback(
    (incoming: FileList | File[]) => {
      const result = processIncomingFiles(incoming, {
        multiple,
        maxFiles,
        maxSize,
        accept,
        acceptPresets,
        validator,
        existing: files,
      })
      applyResult(result)
    },
    [multiple, maxFiles, maxSize, accept, acceptPresets, validator, files, applyResult],
  )

  const removeFile = useCallback(
    (id: string) => {
      setFiles((prev) => {
        const target = prev.find((f) => f.id === id)
        if (target) revokePreview(target)
        const next = prev.filter((f) => f.id !== id)
        onChange?.(next)
        return next
      })
      setError(null)
    },
    [onChange, setError],
  )

  const clearFiles = useCallback(() => {
    setFiles((prev) => {
      prev.forEach(revokePreview)
      onChange?.([])
      return []
    })
    setError(null)
  }, [onChange, setError])

  const setProgress = useCallback((fileId: string, percent: number) => {
    setFiles((prev) => {
      const next = prev.map((f) =>
        f.id === fileId ? { ...f, progress: Math.min(100, Math.max(0, percent)) } : f,
      )
      onChange?.(next)
      return next
    })
  }, [onChange])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragOver(false)
      if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files)
    },
    [addFiles],
  )

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files?.length) addFiles(e.target.files)
      e.target.value = ''
    },
    [addFiles],
  )

  const openFilePicker = useCallback(() => {
    inputRef.current?.click()
  }, [])

  useEffect(() => {
    return () => {
      files.forEach(revokePreview)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cleanup on unmount only
  }, [])

  const resolvedAccept = resolveAcceptString(accept, acceptPresets)

  return {
    files,
    error,
    isDragOver,
    setError,
    addFiles,
    removeFile,
    clearFiles,
    setProgress,
    dragHandlers: {
      onDragOver: handleDragOver,
      onDragLeave: handleDragLeave,
      onDrop: handleDrop,
    },
    inputProps: {
      type: 'file',
      multiple: multiple || undefined,
      accept: resolvedAccept || undefined,
      onChange: handleInputChange,
    },
    openFilePicker,
    inputRef,
  }
}
