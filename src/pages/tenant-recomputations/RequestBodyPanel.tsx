import { Fragment } from 'react'
import CopyButton from '@/components/CopyButton'
import { formatRequestBody } from './utils/formatRequestBody'
import type { ReactNode } from 'react'
import type { RecomputationDefinitionRequest } from '@/types/recomputations'

interface RequestBodyPanelProps {
  method: 'POST' | 'PUT'
  path: string
  body: RecomputationDefinitionRequest
  description: string
  action?: ReactNode
}

// A key (a string followed by a colon) or a string value
const tokenPattern = /("(?:[^"\\]|\\.)*")(?=:)|("(?:[^"\\]|\\.)*")/g

const highlightLine = (line: string): ReactNode[] => {
  const nodes: ReactNode[] = []
  let lastIndex = 0

  for (const match of line.matchAll(tokenPattern)) {
    const index = match.index ?? 0
    if (index > lastIndex) {
      nodes.push(line.slice(lastIndex, index))
    }
    nodes.push(
      <span
        key={index}
        className={match[1] ? 'text-brand-muted' : 'text-emerald-100'}
      >
        {match[0]}
      </span>,
    )
    lastIndex = index + match[0].length
  }
  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex))
  }

  return nodes
}

const RequestBodyPanel = ({
  method,
  path,
  body,
  description,
  action,
}: RequestBodyPanelProps) => {
  const lines = formatRequestBody(body)

  return (
    <div className="flex flex-col gap-5 min-h-0 xl:w-[clamp(24rem,35%,27.5rem)] @7xl:w-128 xl:shrink-0 xl:sticky xl:top-6 xl:max-h-[calc(100vh-3rem)]">
      {action}
      <aside
        aria-label="Request body"
        className="flex flex-col min-h-0 bg-white border border-line rounded-lg overflow-hidden"
      >
        <div className="px-6 pt-4 pb-3">
          <h2 className="section-title">Request body</h2>
          <p className="section-description">{description}</p>
        </div>

        <div className="flex flex-col min-h-0 mx-6 mb-6 rounded-lg bg-gray-800 overflow-hidden">
          <p className="px-4 py-2.5 border-b border-gray-600 break-words font-mono text-[0.8125rem] text-line-strong">
            <b className="font-semibold text-emerald-100">{method}</b>{' '}
            {path.split('/').map((segment, index) => (
              <Fragment key={index}>
                {index > 0 && (
                  <>
                    /<wbr />
                  </>
                )}
                {segment}
              </Fragment>
            ))}
          </p>
          <div className="relative flex flex-col flex-1 min-h-0">
            <CopyButton
              value={lines.join('\n')}
              label="Copy request body"
              size="md"
              dark
              className="absolute right-2.5 top-2.5"
            />
            <pre
              tabIndex={0}
              aria-label="Request body"
              className="flex-1 min-h-0 overflow-auto p-4 font-mono text-xs leading-5 text-subtle"
            >
              <code>
                {lines.map((line, index) => (
                  <Fragment key={index}>
                    {highlightLine(line)}
                    {'\n'}
                  </Fragment>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default RequestBodyPanel
