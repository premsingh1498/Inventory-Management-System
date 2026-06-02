export default function Message({ message, type = "info" }) {
  if (!message) {
    return null;
  }

  return <p className={`message ${type}`}>{message}</p>;
}
