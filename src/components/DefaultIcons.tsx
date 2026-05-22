import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

export function IconUpload(props: IconProps) {
  return (
    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden {...props}>
      <path d='M12 16V4m0 0l-4 4m4-4l4 4' strokeLinecap='round' strokeLinejoin='round' />
      <path d='M4 20h16' strokeLinecap='round' />
    </svg>
  )
}

export function IconFile(props: IconProps) {
  return (
    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden {...props}>
      <path d='M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z' />
      <path d='M14 2v6h6M8 13h8M8 17h8' strokeLinecap='round' />
    </svg>
  )
}

export function IconSpreadsheet(props: IconProps) {
  return (
    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden {...props}>
      <rect x='3' y='3' width='18' height='18' rx='2' />
      <path d='M3 9h18M3 15h18M9 3v18' strokeLinecap='round' />
    </svg>
  )
}

export function IconPdf(props: IconProps) {
  return (
    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden {...props}>
      <path d='M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z' />
      <path d='M14 2v6h6' />
      <text x='7' y='17' fontSize='6' fill='currentColor' stroke='none' fontWeight='bold'>
        PDF
      </text>
    </svg>
  )
}

export function IconImage(props: IconProps) {
  return (
    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden {...props}>
      <rect x='3' y='3' width='18' height='18' rx='2' />
      <circle cx='8.5' cy='8.5' r='1.5' fill='currentColor' stroke='none' />
      <path d='M21 15l-5-5L5 21' strokeLinecap='round' strokeLinejoin='round' />
    </svg>
  )
}

export function IconClose(props: IconProps) {
  return (
    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden {...props}>
      <path d='M18 6L6 18M6 6l12 12' strokeLinecap='round' />
    </svg>
  )
}

export function IconError(props: IconProps) {
  return (
    <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden {...props}>
      <circle cx='12' cy='12' r='10' />
      <path d='M12 8v4M12 16h.01' strokeLinecap='round' />
    </svg>
  )
}
