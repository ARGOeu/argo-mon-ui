import Button from '@/components/Button'

interface AddItemButtonProps {
  label: string
  onClick?: () => void
  disabled?: boolean
  note?: string
}

const AddItemButton = ({
  label,
  onClick,
  disabled = false,
  note,
}: AddItemButtonProps) => (
  <div className="flex flex-col items-start gap-1.5">
    <Button
      type="button"
      variant="outline-primary"
      size="sm"
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </Button>
    {note && <p className="text-xs text-muted">{note}</p>}
  </div>
)

export default AddItemButton
