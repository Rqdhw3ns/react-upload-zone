import type { ReactNode } from 'react'

import type { UploadZoneFile, UploadZoneIcons } from '../types'
import { FileItem } from './FileItem'

interface FileListProps {
  files: UploadZoneFile[]
  showImagePreview?: boolean
  showProgress?: boolean
  progress?: Record<string, number>
  icons?: UploadZoneIcons
  onRemove: (id: string) => void
  disabled?: boolean
  className?: string
  renderFile?: (file: UploadZoneFile, onRemove: () => void) => ReactNode
}

export function FileList({
  files,
  showImagePreview,
  showProgress,
  progress,
  icons,
  onRemove,
  disabled,
  className,
  renderFile,
}: FileListProps) {
  if (files.length === 0) return null

  return (
    <ul className={`ruz-file-list ${className ?? ''}`.trim()}>
      {files.map((file) =>
        renderFile ? (
          <li key={file.id} className='ruz-file-list-custom'>
            {renderFile(file, () => onRemove(file.id))}
          </li>
        ) : (
          <FileItem
            key={file.id}
            item={file}
            showImagePreview={showImagePreview}
            showProgress={showProgress}
            progress={progress?.[file.id]}
            icons={icons}
            onRemove={() => onRemove(file.id)}
            disabled={disabled}
          />
        ),
      )}
    </ul>
  )
}
