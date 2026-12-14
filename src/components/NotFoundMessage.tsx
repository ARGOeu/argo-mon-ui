interface NotFoundMessageProps {
  message: string
}

const NotFoundMessage = ({ message }: NotFoundMessageProps) => (
  <p className="text-center text-base text-subtle italic py-8">{message}</p>
)

export default NotFoundMessage
