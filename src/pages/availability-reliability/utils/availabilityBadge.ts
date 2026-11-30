export const availabilityTone = (value: number, threshold = 95): string =>
  Number.isNaN(value) || value < threshold
    ? 'bg-red-50 text-red-600'
    : 'bg-emerald-50 text-emerald-600'

export const downtimeTone = (value: number, threshold = 0): string =>
  Number.isNaN(value) || value > threshold
    ? 'bg-red-50 text-red-600'
    : 'bg-emerald-50 text-emerald-600'
