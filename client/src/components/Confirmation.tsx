interface ConfirmationProps {
  message: string;
  onClose: () => void;
}

export function Confirmation({ message, onClose }: ConfirmationProps) {
  return (
    <div className="confirmation-banner" role="status">
      <strong>Booking confirmed.</strong> {message}
      <button type="button" onClick={onClose}>
        Close
      </button>
    </div>
  );
}
