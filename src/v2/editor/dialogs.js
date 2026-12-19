// In-app pop-ups that replace the browser's alert() and confirm().
//
//   await showMessage('That photo is too large.')
//   if (await askConfirm({ title: 'Remove section?', message: '…', confirmText: 'Remove', danger: true })) …
//
// <DialogHost /> (Dialog.jsx) must be rendered on the page that uses them.

const queue = []
let listener = null

function open(dialog) {
  return new Promise((resolve) => {
    queue.push({ ...dialog, resolve })
    listener?.()
  })
}

/** A message with one OK button. Resolves when it is closed. */
export const showMessage = (message, { title = 'Please note', okText = 'OK' } = {}) => open({ kind: 'message', title, message, confirmText: okText })

/** Two buttons. Resolves to true when the customer confirms. */
export const askConfirm = ({ title, message, confirmText = 'Yes', cancelText = 'Cancel', danger = false }) => open({ kind: 'confirm', title, message, confirmText, cancelText, danger })

/** For DialogHost: the waiting dialogs, and a way to hear about new ones. */
export const dialogQueue = {
  take: () => queue.splice(0),
  listen(fn) {
    listener = fn
    return () => {
      if (listener === fn) listener = null
    }
  },
}
