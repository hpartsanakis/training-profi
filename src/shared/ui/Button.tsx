import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost'
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: ReactNode; fullWidth?: boolean }

export function Button({ variant = 'primary', icon, fullWidth, className = '', children, ...props }: Props) {
  return <button className={`ui-button ui-button--${variant}${fullWidth ? ' ui-button--full' : ''} ${className}`.trim()} {...props}>{icon}{children}</button>
}
