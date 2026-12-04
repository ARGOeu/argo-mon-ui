import { describeValueList } from './utils/recomputationElements'
import type { ElementValue } from './utils/recomputationElements'

interface ValueProblemNotesProps {
  missing: ElementValue[]
  unused: ElementValue[]
}

const ValueProblemNotes = ({ missing, unused }: ValueProblemNotesProps) => {
  if (missing.length === 0 && unused.length === 0) {
    return null
  }

  return (
    <div
      role="note"
      className="mt-2 flex flex-col gap-1 px-3 py-2 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-800 break-words"
    >
      {missing.length > 0 && (
        <p>Not in the report now: {describeValueList(missing)}.</p>
      )}
      {unused.length > 0 &&
        (missing.length > 0 ? (
          <p>
            Do not exist together with the other choices:{' '}
            {describeValueList(unused)}.
          </p>
        ) : (
          <p>
            Not used: {describeValueList(unused)}. They do not exist together
            with the other choices, so they make no entry
          </p>
        ))}
    </div>
  )
}

export default ValueProblemNotes
