import type { HTMLAttributes, ReactNode } from 'react'

type Props = HTMLAttributes<HTMLElement> & { children: ReactNode; elevated?: boolean }
export function Card({ children, elevated, className = '', ...props }: Props) {
  return <article className={`ui-card${elevated ? ' ui-card--elevated' : ''} ${className}`.trim()} {...props}>{children}</article>
}
