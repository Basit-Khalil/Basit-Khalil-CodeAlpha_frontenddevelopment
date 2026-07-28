export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
}

export type CalcKeyType = 'number' | 'operator' | 'action' | 'scientific' | 'memory';

export interface KeyConfig {
  label: string;
  value: string;
  type: CalcKeyType;
  gridSpan?: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'danger' | 'ghost';
  ariaLabel?: string;
  shortcutHint?: string;
}
