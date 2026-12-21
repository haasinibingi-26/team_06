import {
  Cpu,
  Wrench,
  Code2,
  Music,
  Trophy,
  Rocket,
} from 'lucide-react';

/**
 * Single source of truth for event category visual identity (colors, gradients, icons).
 */
export const CATEGORY_STYLES = {
  Technical: {
    icon: Cpu,
    bg: '#eff6ff',
    color: '#1d4ed8',
    border: '#bfdbfe',
    gradient: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
    accent: '#3b82f6',
  },
  Workshop: {
    icon: Wrench,
    bg: '#f0fdfa',
    color: '#0f766e',
    border: '#99f6e4',
    gradient: 'linear-gradient(135deg, #0d9488 0%, #059669 100%)',
    accent: '#14b8a6',
  },
  Hackathon: {
    icon: Code2,
    bg: '#f5f3ff',
    color: '#6d28d9',
    border: '#ddd6fe',
    gradient: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
    accent: '#8b5cf6',
  },
  Cultural: {
    icon: Music,
    bg: '#fff1f2',
    color: '#be123c',
    border: '#fecdd3',
    gradient: 'linear-gradient(135deg, #e11d48 0%, #db2777 100%)',
    accent: '#f43f5e',
  },
  Sports: {
    icon: Trophy,
    bg: '#fffbeb',
    color: '#b45309',
    border: '#fde68a',
    gradient: 'linear-gradient(135deg, #d97706 0%, #ea580c 100%)',
    accent: '#f59e0b',
  },
  Entrepreneurship: {
    icon: Rocket,
    bg: '#f0f9ff',
    color: '#0369a1',
    border: '#bae6fd',
    gradient: 'linear-gradient(135deg, #0284c7 0%, #4f46e5 100%)',
    accent: '#0ea5e9',
  },
};

export function getCategoryStyle(category) {
  return (
    CATEGORY_STYLES[category] || {
      icon: Cpu,
      bg: '#f1f5f9',
      color: '#334155',
      border: '#cbd5e1',
      gradient: 'linear-gradient(135deg, #475569 0%, #334155 100%)',
      accent: '#64748b',
    }
  );
}
