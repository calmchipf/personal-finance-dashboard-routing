export default function RequestState({ status, error, onRetry, children }) {
  if (status === 'idle' || status === 'loading') return <p role="status">Loading data...</p>;
  if (status === 'error') return <div role="alert" className="notice"><p>{error}</p><button onClick={onRetry}>Retry</button></div>;
  return children;
}
