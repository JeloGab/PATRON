// Removing a blocked date, wherever one is listed: confirm, DELETE, hand back the row.

import { useState } from 'react'
import { useConfirm } from './ConfirmProvider.jsx'
import { authed, isSessionError } from '../lib/api.js'
import { formatLongDate } from '../lib/dates.js'
import { messageFor } from '../lib/errors.js'

export default function BlockRemoveButton({
  block,
  onRemoved,
  onSessionEnd,
  onError,
  label = 'Remove',
  className = 'btn btn--danger btn--tight',
}) {
  const { ask } = useConfirm()
  const [busy, setBusy] = useState(false)

  async function remove() {
    const scope = block.type === 'parish' ? 'the parish block' : 'the priest block'
    const ok = await ask({
      title: 'Remove block',
      message: `Remove ${scope} on ${formatLongDate(block.date)}? The day reopens for scheduling. Events already on it are never touched.`,
      confirmLabel: 'Remove',
    })
    if (!ok) return

    setBusy(true)
    const r = await authed({ method: 'DELETE', path: `/api/blocked-dates/${block.blockedDateId}` })
    setBusy(false)

    if (isSessionError(r)) {
      onSessionEnd?.()
      return
    }
    if (!r.ok) {
      onError?.(messageFor(r))
      return
    }
    onRemoved?.(block)
  }

  return (
    <button type="button" className={className} onClick={remove} disabled={busy}>
      {busy ? 'Removing…' : label}
    </button>
  )
}
