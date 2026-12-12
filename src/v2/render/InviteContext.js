import { createContext, useContext } from 'react'

/**
 * What every section can read while rendering:
 *  doc, pack, palette, fonts, background
 *  mode:      'edit' | 'preview' | 'live'
 *  editor:    null outside the editor, otherwise { selection, select, update, scale, pickImage }
 *  inviteCode / groupSlug: only on a live invite (RSVP uses them)
 */
export const InviteContext = createContext(null)
export const useInvite = () => useContext(InviteContext)
