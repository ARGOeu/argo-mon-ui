export const CERTIFICATE_TAGS = {
  warning: 'info_ext_CERTIFICATE_WARNING',
  critical: 'info_ext_CERTIFICATE_CRITICAL',
} as const

export const CERTIFICATE_TAG_KEYS: string[] = Object.values(CERTIFICATE_TAGS)

// default days for warnign and critical alerts
export const CERTIFICATE_DEFAULTS = {
  warning: '30',
  critical: '15',
} as const

export const sanitizeDays = (value: string) =>
  value.replace(/\D/g, '').slice(0, 4)

export const validateCertificateThresholds = (
  warning: string,
  critical: string,
) => {
  const errors = { warning: '', critical: '' }
  const w = Number(warning)
  const c = Number(critical)

  if (!warning.trim()) {
    errors.warning = 'Warning threshold is required'
  } else if (!Number.isInteger(w) || w < 1) {
    errors.warning = 'Must be a whole number of days greater than 0'
  }

  if (!critical.trim()) {
    errors.critical = 'Critical threshold is required'
  } else if (!Number.isInteger(c) || c < 1) {
    errors.critical = 'Must be a whole number of days greater than 0'
  }

  // critical threshold must be lower that warning threshold
  if (!errors.warning && !errors.critical && c >= w) {
    errors.critical =
      'Critical threshold must be lower than the warning threshold'
  }

  return errors
}

export const buildCertificateTags = (
  warning: string,
  critical: string,
): Record<string, string> => ({
  [CERTIFICATE_TAGS.warning]: String(Number(warning.trim())),
  [CERTIFICATE_TAGS.critical]: String(Number(critical.trim())),
})
