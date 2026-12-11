import { maskRecordId } from '../lib/keys';

/** "Record ••••ABCD", with only the masked ID set as a code. */
export function RecordName({ id }: { id: string }) {
  const masked = maskRecordId(id);
  return (
    <span className="record-name" aria-label={masked}>
      Record <span className="code">{masked.replace(/^Record /, '')}</span>
    </span>
  );
}
