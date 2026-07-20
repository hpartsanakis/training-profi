import type { InputHTMLAttributes, ReactNode } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; leading?: ReactNode }
export function FormField({ label, hint, leading, className = '', ...props }: Props) {
  return <label className='ui-field'><span className='ui-field__label'>{label}</span><span className='ui-field__control'>{leading}<input className={`ui-input ${className}`.trim()} {...props}/></span>{hint&&<small>{hint}</small>}</label>
}
