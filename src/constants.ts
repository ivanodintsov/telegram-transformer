import { formatters } from './formatters';
import { Options } from './types';

export const DEFAULT_OPTIONS: Required<Options> = {
  formatters,
  startFrom: 0,
} as const;
