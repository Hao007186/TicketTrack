import { errorMessage } from "../api/errors";
import { buttonSecondary, errorBox } from "./ui";

export function QueryError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div className={`${errorBox} px-6 py-5`}>
      <p>{errorMessage(error)}</p>
      <button type="button" className={`${buttonSecondary} mt-3`} onClick={onRetry}>
        重試
      </button>
    </div>
  );
}
