import { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  useGetTopologyEndpoints,
  useGetTopologyServiceTypes,
  useCreateTopologyEndpointMutation,
} from '@/hooks/useTopology'
import { useSelectedTenant } from '@/contexts/selected-tenant'
import { useAuth } from '@/auth/useAuth'
import { toast } from 'sonner'
import PageHeader from '@/components/PageHeader'
import Button from '@/components/Button'
import LoadingSpinner from '@/components/LoadingSpinner'
import ErrorDisplay from '@/components/ErrorDisplay'
import SelectDropdown from '@/components/SelectDropdown'
import { isNotFoundError } from '@/utils/isNotFoundError'
import {
  getContactValidationErrors,
  getValidContactEmails,
  isValidEmail,
} from './utils/topologyValidation'
import { replaceEndpoint, splitEndpoint } from './utils/topologyEndpointGroups'
import {
  WEB_PORTAL_TAGS,
  WEB_PORTAL_TAG_KEYS,
  isWebPortalService,
  parseUrlParts,
  applyUrlParts,
  getExplicitPort,
} from './utils/webportalAdvancedConfig'
import {
  API_ADVANCED_TAGS,
  API_ADVANCED_TAG_KEYS,
  isApiService,
  parseJsonValues,
  cleanJsonValues,
  buildApiAdvancedTags,
} from './utils/apiAdvancedConfig'
import {
  CERTIFICATE_TAGS,
  CERTIFICATE_TAG_KEYS,
  CERTIFICATE_DEFAULTS,
  sanitizeDays,
  validateCertificateThresholds,
  buildCertificateTags,
} from './utils/certAdvancedConfig'
import NotificationsSection from './NotificationsSection'
import GroupSelector from './GroupSelector'
import LabelsInput from './LabelsInput'
import KeyValueInput from './KeyValueInput'
import type { Label } from './KeyValueInput'
import type { Contact } from './NotificationsSection'
import type { EndpointWithGroups, TopologyTags } from '@/types/topology'

const sectionClass =
  'grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-2 lg:gap-8 mb-6 animate-fade-in'
const sectionContentClass =
  'min-w-0 bg-surface-muted border border-line rounded-lg px-5 py-3 flex flex-col gap-2'
const labelClass = 'text-sm font-medium text-body mb-1'
const errorInputClass =
  '!border-red-500 focus:!border-red-500 focus:!ring-red-500/10'

const today = new Date().toISOString().split('T')[0]

const lastUpdatedKeys = ['last_updated_userid', 'last_updated_username']

const getLastUpdatedTags = (tags: TopologyTags = {}): TopologyTags =>
  Object.fromEntries(
    Object.entries(tags).filter(([key]) => lastUpdatedKeys.includes(key)),
  )

// service types with an advanced configuration section whose port and path are kept in sync with the url
const hasUrlPartsConfig = (service: string) =>
  isWebPortalService(service) || isApiService(service)

// tags managed by the advanced configuration section, hidden from metadata
const ADVANCED_TAG_KEYS: string[] = Array.from(
  new Set([
    ...WEB_PORTAL_TAG_KEYS,
    ...API_ADVANCED_TAG_KEYS,
    ...CERTIFICATE_TAG_KEYS,
  ]),
)

interface FormData {
  service: string
  url: string
  friendlyName: string
  tags: string[]
  groups: string[]
  monitored: boolean
  metadata: Label[]
  notificationsEnabled: boolean
  contacts: Contact[]
  port: string
  path: string
  keyword: string
  jsonKey: string
  jsonValues: string[]
  certWarning: string
  certCritical: string
}

interface FormErrors {
  service: string
  url: string
  group: string
  contacts: string[]
  port: string
  jsonKey: string
  certWarning: string
  certCritical: string
}

interface CreateTopologyEndpointProps {
  tenantId?: string
  editingEndpoint?: EndpointWithGroups
  onClose?: () => void
}

const CreateTopologyEndpoint = ({
  tenantId: tenantIdProp,
  editingEndpoint,
  onClose,
}: CreateTopologyEndpointProps = {}) => {
  const { id: tenantIdParam } = useParams<{ id?: string }>()
  const tenantId = tenantIdProp ?? tenantIdParam ?? ''
  const isEditMode = !!editingEndpoint
  const navigate = useNavigate()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { tenant: tenantData } = useSelectedTenant()
  const { profile } = useAuth()

  const { data: latestEndpoints, error: latestEndpointsError } =
    useGetTopologyEndpoints(tenantId, '')

  const hasNoExistingEndpoints = isNotFoundError(latestEndpointsError)
  const canSaveEndpoint =
    latestEndpoints !== undefined || hasNoExistingEndpoints

  const {
    data: serviceTypes,
    isLoading: isLoadingTypes,
    error: typesError,
  } = useGetTopologyServiceTypes(tenantId)

  const createMutation = useCreateTopologyEndpointMutation()

  const [isGroupSaving, setIsGroupSaving] = useState(false)

  const [formData, setFormData] = useState<FormData>(() => {
    if (editingEndpoint) {
      const labelsTag = editingEndpoint.tags?.labels ?? ''
      return {
        service: editingEndpoint.service,
        url: editingEndpoint.tags?.info_URL ?? editingEndpoint.hostname,
        friendlyName: editingEndpoint.tags?.info_fname ?? '',
        tags: labelsTag
          ? labelsTag
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
        groups: editingEndpoint.groups,
        monitored: editingEndpoint.tags?.monitored === '1',
        metadata: Object.entries(editingEndpoint.tags ?? {})
          .filter(
            ([key]) =>
              key !== 'monitored' &&
              key !== 'labels' &&
              key !== 'info_ID' &&
              key !== 'info_URL' &&
              key !== 'info_fname' &&
              key !== 'hostname' &&
              key !== 'last_updated_userid' &&
              key !== 'last_updated_username' &&
              !ADVANCED_TAG_KEYS.includes(key),
          )
          .map(([key, value]) => ({ id: crypto.randomUUID(), key, value })),
        notificationsEnabled: editingEndpoint.notifications?.enabled ?? false,
        contacts: editingEndpoint.notifications?.contacts?.length
          ? editingEndpoint.notifications.contacts.map((email) => ({
              id: crypto.randomUUID(),
              value: email,
            }))
          : [{ id: crypto.randomUUID(), value: '' }],
        port: getExplicitPort(
          editingEndpoint.tags?.info_URL ?? editingEndpoint.hostname,
        ),
        path: editingEndpoint.tags?.[WEB_PORTAL_TAGS.path] ?? '',
        keyword: editingEndpoint.tags?.[WEB_PORTAL_TAGS.keyword] ?? '',
        jsonKey: editingEndpoint.tags?.[API_ADVANCED_TAGS.jsonKey] ?? '',
        // the stored value is either a plain string or a json array string
        jsonValues: parseJsonValues(
          editingEndpoint.tags?.[API_ADVANCED_TAGS.jsonValue],
        ),
        // fall back to the defaults when the endpoint has no (or an empty) value stored
        certWarning:
          editingEndpoint.tags?.[CERTIFICATE_TAGS.warning] ||
          CERTIFICATE_DEFAULTS.warning,
        certCritical:
          editingEndpoint.tags?.[CERTIFICATE_TAGS.critical] ||
          CERTIFICATE_DEFAULTS.critical,
      }
    }
    return {
      service: '',
      url: '',
      friendlyName: '',
      tags: [],
      groups: [],
      monitored: true,
      metadata: [],
      notificationsEnabled: false,
      contacts: [{ id: crypto.randomUUID(), value: '' }],
      port: '',
      path: '',
      keyword: '',
      jsonKey: '',
      jsonValues: [],
      certWarning: CERTIFICATE_DEFAULTS.warning,
      certCritical: CERTIFICATE_DEFAULTS.critical,
    }
  })

  const [errors, setErrors] = useState<FormErrors>({
    service: '',
    url: '',
    group: '',
    contacts: [''],
    port: '',
    jsonKey: '',
    certWarning: '',
    certCritical: '',
  })

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  const handleServiceChange = (value: string) => {
    setFormData((prev) => {
      const next = { ...prev, service: value }
      // when user switches to a webportal or api service type extract possible arguments (port,path) from the url value
      if (hasUrlPartsConfig(value) && !prev.port && !prev.path) {
        const parts = parseUrlParts(prev.url)
        if (parts) Object.assign(next, parts)
      }
      return next
    })
    if (value) {
      setErrors((prev) => ({ ...prev, service: '' }))
    }
  }

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target
    setFormData((prev) => {
      const next = { ...prev, url: value }
      if (hasUrlPartsConfig(prev.service)) {
        const parts = parseUrlParts(value)
        if (parts) Object.assign(next, parts)
      }
      return next
    })
    if (value.trim()) {
      setErrors((prev) => ({ ...prev, url: '' }))
    }
  }

  const handlePortChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const port = e.target.value.replace(/\D/g, '').slice(0, 5)
    const portNumber = Number(port)
    const isValid = port === '' || (portNumber >= 1 && portNumber <= 65535)

    setFormData((prev) => ({
      ...prev,
      port,
      url: isValid ? (applyUrlParts(prev.url, { port }) ?? prev.url) : prev.url,
    }))
    setErrors((prev) => ({ ...prev, port: '' }))
  }

  const handlePathChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let path = e.target.value.trim()
    if (path && !path.startsWith('/')) path = `/${path}`
    setFormData((prev) => ({
      ...prev,
      path,
      url: applyUrlParts(prev.url, { path }) ?? prev.url,
    }))
  }

  const handleJsonKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target
    setFormData((prev) => ({ ...prev, jsonKey: value }))
    setErrors((prev) => ({ ...prev, jsonKey: '' }))
  }

  const handleJsonValuesChange = (jsonValues: string[]) => {
    setFormData((prev) => ({ ...prev, jsonValues }))
    setErrors((prev) => ({ ...prev, jsonKey: '' }))
  }

  // both certificate errors are cleared together because they are validated against each other
  const handleCertificateDaysChange =
    (field: 'certWarning' | 'certCritical') =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = sanitizeDays(e.target.value)
      setFormData((prev) => ({ ...prev, [field]: value }))
      setErrors((prev) => ({ ...prev, certWarning: '', certCritical: '' }))
    }

  const handleContactChange = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c, i) =>
        i === index ? { ...c, value } : c,
      ),
    }))

    const updatedErrors = [...errors.contacts]
    if (!value.trim() || isValidEmail(value)) {
      updatedErrors[index] = ''
    } else {
      updatedErrors[index] = 'Invalid email'
    }
    setErrors((prev) => ({ ...prev, contacts: updatedErrors }))
  }

  const handleAddContact = () => {
    setFormData((prev) => ({
      ...prev,
      contacts: [...prev.contacts, { id: crypto.randomUUID(), value: '' }],
    }))
    setErrors((prev) => ({ ...prev, contacts: [...prev.contacts, ''] }))
  }

  const handleRemoveContact = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      contacts: prev.contacts.filter((_, i) => i !== index),
    }))
    setErrors((prev) => ({
      ...prev,
      contacts: prev.contacts.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = () => {
    const newErrors: FormErrors = {
      service: '',
      url: '',
      group: '',
      contacts: formData.contacts.map(() => ''),
      port: '',
      jsonKey: '',
      certWarning: '',
      certCritical: '',
    }

    let hasError = false

    if (!formData.service) {
      newErrors.service = 'Service type is required'
      hasError = true
    }

    const trimmedUrl = formData.url.trim()
    if (!trimmedUrl) {
      newErrors.url = 'URL is required'
      hasError = true
    } else {
      try {
        const parsed = new URL(trimmedUrl)
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          newErrors.url = 'URL must start with http:// or https://'
          hasError = true
        }
      } catch {
        newErrors.url = !trimmedUrl.includes('://')
          ? 'Please enter a URL starting with http:// or https://'
          : 'Please enter a valid URL (e.g. https://example.com)'
        hasError = true
      }
    }

    if (formData.groups.length === 0) {
      newErrors.group = 'At least one group is required'
      hasError = true
    }

    const shouldCheckAllGroups =
      !isEditMode ||
      trimmedUrl !== editingEndpoint.tags?.info_URL ||
      formData.service !== editingEndpoint.service

    // Check only the added groups, unless the URL or service changed
    const groupsToCheck = shouldCheckAllGroups
      ? formData.groups
      : formData.groups.filter(
          (group) => !editingEndpoint?.groups.includes(group),
        )

    const duplicateGroups = groupsToCheck.filter((group) =>
      (latestEndpoints ?? []).some(
        (e) =>
          e.tags?.info_URL === trimmedUrl &&
          e.service === formData.service &&
          e.group === group,
      ),
    )

    if (duplicateGroups.length > 0) {
      newErrors.url = `This URL already exists for service type "${formData.service}" in ${duplicateGroups.length > 1 ? 'groups' : 'group'} ${duplicateGroups.map((group) => `"${group}"`).join(', ')}`
      hasError = true
    }

    if (
      formData.metadata.some(
        (label) => label.key.trim().toLowerCase() === 'labels',
      )
    ) {
      hasError = true
    }

    const isWebPortal = isWebPortalService(formData.service)
    const isApi = isApiService(formData.service)
    const hasUrlParts = isWebPortal || isApi

    if (hasUrlParts && formData.port.trim()) {
      const portNumber = Number(formData.port)
      if (
        !Number.isInteger(portNumber) ||
        portNumber < 1 ||
        portNumber > 65535
      ) {
        newErrors.port = 'Port must be a number between 1 and 65535'
        hasError = true
      }
    }

    // expected values are meaningless without the key they belong to
    if (
      isApi &&
      cleanJsonValues(formData.jsonValues).length > 0 &&
      !formData.jsonKey.trim()
    ) {
      newErrors.jsonKey = 'A JSON key is required when an expected value is set'
      hasError = true
    }

    // certificate expiration thresholds are shared between webportal and api
    if (hasUrlParts) {
      const certErrors = validateCertificateThresholds(
        formData.certWarning,
        formData.certCritical,
      )
      if (certErrors.warning || certErrors.critical) {
        newErrors.certWarning = certErrors.warning
        newErrors.certCritical = certErrors.critical
        hasError = true
      }
    }

    if (formData.notificationsEnabled) {
      const contactErrors = getContactValidationErrors(formData.contacts, true)
      if (contactErrors.some((error) => !!error)) {
        newErrors.contacts = contactErrors
        hasError = true
      }
    }

    if (hasError) {
      setErrors(newErrors)
      return
    }

    const extractedHostname = new URL(trimmedUrl).hostname
    const explicitPort = getExplicitPort(trimmedUrl)

    const resolvedInfoId = isEditMode
      ? editingEndpoint.tags?.info_ID || crypto.randomUUID()
      : crypto.randomUUID()

    const rootHostname = `${extractedHostname}_${resolvedInfoId}`

    // Without a profile id, keep the last updated tags the endpoint already has
    const lastUpdatedTags = profile?.id
      ? {
          last_updated_userid: profile.id,
          last_updated_username:
            profile.uid ||
            [profile.name, profile.surname].filter(Boolean).join(' '),
        }
      : getLastUpdatedTags(editingEndpoint?.tags)

    const updatedFields = {
      service: formData.service,
      hostname: rootHostname,
      tags: {
        monitored: formData.monitored ? '1' : '0',
        info_URL: trimmedUrl,
        info_fname: formData.friendlyName.trim(),
        hostname: extractedHostname,
        ...(formData.tags.length > 0
          ? { labels: formData.tags.join(',') }
          : {}),
        ...Object.fromEntries(
          formData.metadata
            .filter((label) => label.key.trim())
            .map((label) => [label.key.trim(), label.value.trim()]),
        ),
        // port, path and certificate thresholds are shared between webportal and api
        ...(hasUrlParts
          ? {
              ...(explicitPort ? { [WEB_PORTAL_TAGS.port]: explicitPort } : {}),
              ...(formData.path.trim()
                ? { [WEB_PORTAL_TAGS.path]: formData.path.trim() }
                : {}),
              ...buildCertificateTags(
                formData.certWarning,
                formData.certCritical,
              ),
            }
          : {}),
        ...(isWebPortal && formData.keyword.trim()
          ? { [WEB_PORTAL_TAGS.keyword]: formData.keyword.trim() }
          : {}),
        ...(isApi
          ? buildApiAdvancedTags(
              trimmedUrl,
              formData.jsonKey,
              formData.jsonValues,
            )
          : {}),
        info_ID: resolvedInfoId,
        ...lastUpdatedTags,
      },
      notifications: {
        enabled: formData.notificationsEnabled,
        contacts: getValidContactEmails(formData.contacts),
      },
    }

    const updatedEndpoint: EndpointWithGroups = {
      ...(isEditMode ? editingEndpoint : { type: 'SERVICEGROUPS' }),
      date: today,
      ...updatedFields,
      groups: formData.groups,
    }

    const payload = isEditMode
      ? replaceEndpoint(latestEndpoints ?? [], editingEndpoint, updatedEndpoint)
      : [...(latestEndpoints ?? []), ...splitEndpoint(updatedEndpoint)]

    createMutation.mutate(
      { tenantId, data: payload },
      {
        onSuccess: () => {
          toast.success(
            isEditMode
              ? 'Topology endpoint updated successfully!'
              : 'Topology endpoint created successfully!',
          )
          if (timerRef.current) {
            clearTimeout(timerRef.current)
          }
          timerRef.current = setTimeout(() => {
            if (onClose) {
              onClose()
            } else {
              navigate(`/tenants/${tenantId}/topology#endpoints`)
            }
          }, 2000)
        },
        onError: (error) => {
          toast.error(
            `Failed to ${isEditMode ? 'update' : 'create'} topology endpoint: ${error.message}`,
          )
        },
      },
    )
  }

  const selectedServiceType = serviceTypes?.find(
    (st) => st.name === formData.service,
  )

  return (
    <div className="page-container">
      <PageHeader
        title={isEditMode ? 'Edit Topology Endpoint' : 'Add Topology Endpoint'}
        subtitle={
          <>
            {isEditMode
              ? 'Update the topology endpoint for tenant '
              : 'Configure and register a new topology endpoint for tenant '}
            <strong>{tenantData?.info.name ?? '...'}</strong>
          </>
        }
        navigateTo={{
          label: 'Back to Topology',
          to: `/tenants/${tenantId}/topology#endpoints`,
          onClick: onClose,
        }}
      />

      {latestEndpointsError && !canSaveEndpoint && (
        <div className="mb-3">
          <ErrorDisplay
            error={`The endpoint cannot be saved at the moment. ${latestEndpointsError.message}`}
            context="existing endpoints"
          />
        </div>
      )}

      <div className="flex justify-end items-center mb-4">
        <Button
          variant="primary"
          size="md"
          onClick={handleSubmit}
          disabled={
            createMutation.isPending || !canSaveEndpoint || isGroupSaving
          }
        >
          {createMutation.isPending ? (
            <>
              <LoadingSpinner size="xs" />
              Saving...
            </>
          ) : isEditMode ? (
            'Update Endpoint'
          ) : (
            'Add Endpoint'
          )}
        </Button>
      </div>

      {/* Endpoint details */}
      <div className={sectionClass}>
        <div>
          <p className="section-title">Endpoint Details</p>
          <p className="section-description">
            Select the service type and provide the endpoint URL
          </p>
        </div>
        <div className={sectionContentClass}>
          {isEditMode && editingEndpoint?.tags?.info_ID && (
            <div className="flex flex-col">
              <label className={labelClass}>Endpoint ID</label>
              <input
                type="text"
                value={editingEndpoint.tags.info_ID}
                disabled
                className="font-mono"
              />
            </div>
          )}

          {/* Service type */}
          <div className="flex flex-col">
            <label className={labelClass}>
              Service Type <span className="required">*</span>
            </label>
            {isLoadingTypes ? (
              <div className="flex items-center gap-2 text-sm text-muted py-2">
                <LoadingSpinner size="xs" />
                Loading service types...
              </div>
            ) : typesError ? (
              <ErrorDisplay error={typesError} context="service types" />
            ) : (
              <SelectDropdown
                value={formData.service}
                onChange={handleServiceChange}
                options={
                  serviceTypes?.map((st) => ({
                    value: st.name,
                    label: st.name,
                  })) ?? []
                }
                placeholder="Select a service type..."
                searchable
              />
            )}
            {errors.service && (
              <span className="text-xs text-red-500 mt-1">
                {errors.service}
              </span>
            )}
            {/* Description preview for selected service */}
            {selectedServiceType && (
              <p className="text-xs text-muted mt-1.5 truncate">
                {selectedServiceType.description}
              </p>
            )}
          </div>

          {/* Hostname / URL */}
          <div className="flex flex-col">
            <label className={labelClass}>
              URL <span className="required">*</span>
            </label>
            <input
              type="text"
              name="url"
              value={formData.url}
              onChange={handleUrlChange}
              placeholder="Enter the endpoint URL (e.g. https://example.com/path)"
              className={errors.url ? errorInputClass : ''}
            />
            {errors.url && (
              <span className="text-xs text-red-500 mt-1">{errors.url}</span>
            )}
          </div>

          {/* Friendly name */}
          <div className="flex flex-col">
            <label className={labelClass}>Friendly Name</label>
            <input
              type="text"
              name="friendlyName"
              value={formData.friendlyName}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  friendlyName: e.target.value,
                }))
              }
              placeholder="Enter a friendly name for this endpoint"
            />
          </div>

          {/* Labels */}
          <div className="flex flex-col">
            <label className={labelClass}>Labels</label>
            <LabelsInput
              tags={formData.tags}
              onChange={(tags) => setFormData((prev) => ({ ...prev, tags }))}
            />
            <p className="text-xs text-muted mt-1">
              Press 'Enter' or 'Space' to add a label
            </p>
          </div>

          {/* Advanced configuration (optional) - appears only for webportal and api service types */}
          {hasUrlPartsConfig(formData.service) && (
            <div className="flex flex-col gap-2 border-t border-line pt-3 mt-1">
              <p className="text-sm font-semibold text-body">
                Advanced configuration{' '}
                <span className="text-xs font-normal text-muted">
                  (optional)
                </span>
              </p>

              {/* Port and path - shared by webportal and api */}
              <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-2">
                <div className="flex flex-col">
                  <label className={labelClass}>Port</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formData.port}
                    onChange={handlePortChange}
                    placeholder="e.g. 443"
                    className={errors.port ? errorInputClass : ''}
                  />
                  {errors.port && (
                    <span className="text-xs text-red-500 mt-1">
                      {errors.port}
                    </span>
                  )}
                </div>

                <div className="flex flex-col">
                  <label className={labelClass}>Path</label>
                  <input
                    type="text"
                    value={formData.path}
                    onChange={handlePathChange}
                    placeholder={
                      isApiService(formData.service)
                        ? 'e.g. /api/v2/status'
                        : 'e.g. /news'
                    }
                  />
                </div>
              </div>

              {/* Webportal only */}
              {isWebPortalService(formData.service) && (
                <div className="flex flex-col">
                  <label className={labelClass}>Keyword to check</label>
                  <input
                    type="text"
                    value={formData.keyword}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        keyword: e.target.value,
                      }))
                    }
                    placeholder="Keyword that must appear on the page"
                  />
                </div>
              )}

              {/* Api only */}
              {isApiService(formData.service) && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="flex flex-col">
                      <label className={labelClass}>JSON key</label>
                      <input
                        type="text"
                        value={formData.jsonKey}
                        onChange={handleJsonKeyChange}
                        placeholder="e.g. data or data.health.status"
                        className={errors.jsonKey ? errorInputClass : ''}
                      />
                      {errors.jsonKey && (
                        <span className="text-xs text-red-500 mt-1">
                          {errors.jsonKey}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col">
                      <label className={labelClass}>Expected values</label>
                      <LabelsInput
                        tags={formData.jsonValues}
                        onChange={handleJsonValuesChange}
                      />
                      <p className="text-xs text-muted mt-1">
                        Press 'Enter' to add a value
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-muted">
                    The JSON key can be a nested key path, with each level
                    separated by a dot (e.g. <code>data.health.status</code>).
                    If expected values are set, the value at that path must
                    match one of them.
                  </p>
                </>
              )}

              {/* Certificate expiration thresholds - shared by webportal and api */}
              <div className="flex flex-col gap-2 border-t border-line pt-3 mt-1">
                <p className="text-sm font-medium text-body">
                  Certificate expiration
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex flex-col">
                    <label className={labelClass}>Warning (days)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.certWarning}
                      onChange={handleCertificateDaysChange('certWarning')}
                      placeholder={`e.g. ${CERTIFICATE_DEFAULTS.warning}`}
                      className={errors.certWarning ? errorInputClass : ''}
                    />
                    {errors.certWarning && (
                      <span className="text-xs text-red-500 mt-1">
                        {errors.certWarning}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col">
                    <label className={labelClass}>Critical (days)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.certCritical}
                      onChange={handleCertificateDaysChange('certCritical')}
                      placeholder={`e.g. ${CERTIFICATE_DEFAULTS.critical}`}
                      className={errors.certCritical ? errorInputClass : ''}
                    />
                    {errors.certCritical && (
                      <span className="text-xs text-red-500 mt-1">
                        {errors.certCritical}
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-muted">
                  Raise a warning or critical status when the certificate
                  expires within the given number of days (defaults:{' '}
                  {CERTIFICATE_DEFAULTS.warning} and{' '}
                  {CERTIFICATE_DEFAULTS.critical}).
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Groups */}
      <div className={sectionClass}>
        <div>
          <p className="section-title">Groups</p>
          <p className="section-description">
            Assign this endpoint to one or more groups
          </p>
        </div>
        <div className={sectionContentClass}>
          <GroupSelector
            tenantId={tenantId}
            tenantName={tenantData?.info.name ?? ''}
            value={formData.groups}
            onChange={(groups) => {
              setFormData((prev) => ({ ...prev, groups }))
              if (groups.length) setErrors((prev) => ({ ...prev, group: '' }))
            }}
            error={errors.group}
            onGroupSaving={setIsGroupSaving}
          />
        </div>
      </div>

      {/* Monitoring */}
      <div className={sectionClass}>
        <div>
          <p className="section-title">Monitoring</p>
          <p className="section-description">
            Configure whether this endpoint is monitored
          </p>
        </div>
        <div className={sectionContentClass}>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              className="toggle toggle-brand"
              checked={formData.monitored}
              onChange={() =>
                setFormData((prev) => ({ ...prev, monitored: !prev.monitored }))
              }
            />
            <div>
              <p className="text-sm font-semibold text-body">
                {formData.monitored ? 'Monitored' : 'Not monitored'}
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Notifications */}
      <div className={sectionClass}>
        <NotificationsSection
          subtitle="endpoint"
          enabled={formData.notificationsEnabled}
          onEnabledChange={(v) =>
            setFormData((prev) => ({ ...prev, notificationsEnabled: v }))
          }
          contacts={formData.contacts}
          contactErrors={errors.contacts}
          onContactChange={handleContactChange}
          onAddContact={handleAddContact}
          onRemoveContact={handleRemoveContact}
        />
      </div>

      {/* Metadata */}
      <div className={sectionClass}>
        <div>
          <p className="section-title">Metadata</p>
          <p className="section-description">
            Add custom key-value metadata to this endpoint
          </p>
        </div>
        <div className={sectionContentClass}>
          <KeyValueInput
            labels={formData.metadata}
            onLabelsChange={(metadata) =>
              setFormData((prev) => ({ ...prev, metadata }))
            }
            disallowedKeys={[
              {
                key: 'labels',
                message: '"labels" cannot be used as a key',
              },
              {
                key: 'monitored',
                message: '"monitored" cannot be used as a key',
              },
              {
                key: 'info_ID',
                message: '"info_ID" cannot be used as a key',
              },
              {
                key: 'info_URL',
                message: '"info_URL" cannot be used as a key',
              },
              {
                key: 'info_fname',
                message: '"info_fname" cannot be used as a key',
              },
              {
                key: 'hostname',
                message: '"hostname" cannot be used as a key',
              },
              {
                key: 'last_updated_userid',
                message: '"last_updated_userid" cannot be used as a key',
              },
              {
                key: 'last_updated_username',
                message: '"last_updated_username" cannot be used as a key',
              },
              ...ADVANCED_TAG_KEYS.map((key) => ({
                key,
                message: `"${key}" cannot be used as a key`,
              })),
            ]}
          />
        </div>
      </div>
    </div>
  )
}

export default CreateTopologyEndpoint
