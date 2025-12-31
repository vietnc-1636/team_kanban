'use client'

import { FormHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  children: ReactNode
}

export function Form({ children, className, ...props }: FormProps) {
  return (
    <form className={cn('space-y-4', className)} {...props}>
      {children}
    </form>
  )
}

export interface FormFieldProps {
  children: ReactNode
  className?: string
}

export function FormField({ children, className }: FormFieldProps) {
  return <div className={cn('space-y-2', className)}>{children}</div>
}

export interface FormErrorProps {
  error?: string
}

export function FormError({ error }: FormErrorProps) {
  if (!error) return null

  return (
    <div className="rounded-md bg-red-50 p-3">
      <p className="text-sm text-red-800">{error}</p>
    </div>
  )
}

export interface FormSuccessProps {
  message?: string
}

export function FormSuccess({ message }: FormSuccessProps) {
  if (!message) return null

  return (
    <div className="rounded-md bg-green-50 p-3">
      <p className="text-sm text-green-800">{message}</p>
    </div>
  )
}
