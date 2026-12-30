import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';

// The caller passes a stable argument (primitive or memoized object).
// Cleanup cancels both the debounce timer and the in-flight thunk.
export function useRequest(thunk, argument, revision = 0, debounce = 0) {
  const dispatch = useDispatch();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let request;
    const timer = setTimeout(() => { request = dispatch(thunk(argument)); }, debounce);
    return () => {
      clearTimeout(timer);
      request?.abort();
    };
  }, [dispatch, thunk, argument, revision, debounce, attempt]);
  return () => setAttempt(value => value + 1);
}
