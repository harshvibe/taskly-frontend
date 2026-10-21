// "Extras" are the task fields the current backend cannot store yet:
// priority, due date and the "In progress" status.
//
// Until the backend supports them, they are kept in this browser, per signed-in user:
//   { [taskId]: { status, priority, dueDate } }
// Set VITE_API_EXTENDED_TASKS=true once the API stores them, and this file is no longer used.

const keyFor = (userId) => `taskly.extras.${userId}`

export function loadExtras(userId) {
  try {
    return JSON.parse(localStorage.getItem(keyFor(userId)) || '{}')
  } catch {
    return {}
  }
}

export function saveExtras(userId, extras) {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(extras))
  } catch {
    /* storage unavailable: extras simply won't persist */
  }
}
