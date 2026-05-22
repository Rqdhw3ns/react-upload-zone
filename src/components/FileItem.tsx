import { formatBytes } from '../formatBytes'
import type { UploadZoneFile, UploadZoneIcons } from '../types'
import { IconClose, IconFile, IconImage, IconPdf, IconSpreadsheet } from './DefaultIcons'

interface FileItemProps {
  item: UploadZoneFile
  showImagePreview?: boolean
  showProgress?: boolean
  progress?: number
  icons?: UploadZoneIcons
  onRemove: () => void
  disabled?: boolean
}

function FileTypeIcon({ item, icons }: { item: UploadZoneFile; icons?: UploadZoneIcons }) {
  if (icons?.file) return <>{icons.file}</>
  if (item.category === 'image' && icons?.image) return <>{icons.image}</>
  if (item.category === 'spreadsheet' && icons?.spreadsheet) return <>{icons.spreadsheet}</>
  if (item.file.type === 'application/pdf' && icons?.pdf) return <>{icons.pdf}</>

  const className = 'ruz-file-icon'
  if (item.category === 'image') return <IconImage className={className} />
  if (item.category === 'spreadsheet') return <IconSpreadsheet className={className} />
  if (item.file.type === 'application/pdf' || item.file.name.endsWith('.pdf')) {
    return <IconPdf className={className} />
  }
  return <IconFile className={className} />
}

export function FileItem({
  item,
  showImagePreview = true,
  showProgress = false,
  progress,
  icons,
  onRemove,
  disabled,
}: FileItemProps) {
  const percent = progress ?? item.progress ?? 0
  const showBar = showProgress && percent > 0 && percent < 100

  return (
    <li className={`ruz-file-item ${item.error ? 'ruz-file-item--error' : ''}`}>
      {showImagePreview && item.previewUrl ? (
        <img src={item.previewUrl} alt='' className='ruz-file-thumb' />
      ) : (
        <div className='ruz-file-icon-wrap'>
          <FileTypeIcon item={item} icons={icons} />
        </div>
      )}

      <div className='ruz-file-meta'>
        <span className='ruz-file-name' title={item.file.name}>
          {item.file.name}
        </span>
        <span className='ruz-file-size'>{formatBytes(item.file.size)}</span>
        {item.error && <span className='ruz-file-error-text'>{item.error}</span>}
        {showBar && (
          <div className='ruz-progress' role='progressbar' aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
            <div className='ruz-progress-bar' style={{ width: `${percent}%` }} />
          </div>
        )}
        {showProgress && percent >= 100 && (
          <span className='ruz-progress-done'>Complete</span>
        )}
      </div>

      <button
        type='button'
        className='ruz-remove-btn'
        onClick={onRemove}
        disabled={disabled}
        aria-label={`Remove ${item.file.name}`}
      >
        {icons?.remove ?? <IconClose width={14} height={14} />}
      </button>
    </li>
  )
}
