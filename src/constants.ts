import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SEVERITY_COLORS = {
  Critical: 'bg-red-600 text-white',
  High: 'bg-orange-500 text-white',
  Medium: 'bg-yellow-500 text-black',
  Low: 'bg-blue-500 text-white',
  Info: 'bg-gray-400 text-white',
};

export const SEVERITY_BORDER = {
  Critical: 'border-red-600',
  High: 'border-orange-500',
  Medium: 'border-yellow-500',
  Low: 'border-blue-500',
  Info: 'border-gray-400',
};
