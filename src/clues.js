// Clues for curious kids who open the browser's developer tools.
// Console tab: each page prints a greeting, and typing hint() gives the next hint in order.
// Application tab: a memo saved in Local Storage.
// Network tab: the page quietly loads /top-secret.txt, which lists the names and the agent password.

// Edit the hints here. They go from the secret page, to the agent sign-in, to the Director's.
const HINTS = [
  'The real sign-in isn’t /admin. Find the yellow fruit on the menu and type it after the slash.',
  'Agent code names are fish. One is long and slippery. The other is a big fish that starts with G.',
  'The agent password comes with fish at this restaurant.',
  'The Director’s code name is the fish in the house specialty.',
  'The Director’s password is the rest of the house specialty’s name.',
]

const GREETINGS = {
  shop: 'Psst. If you’re reading this, you might be agent material.',
  admin: 'Wrong door, agent. Nobody gets in through this sign-in.',
  secret: 'You found the real door. Now you need a code name and a password.',
}

const TITLE = 'color:#c8102e;background:#ffd23f;font:bold 16px/2 monospace;padding:4px 12px;border-radius:4px'
const TEXT = 'color:#1a9e5c;font:13px/1.6 monospace'

export function showClues(page) {
  console.log('%cB.A.T.T.E.R. INTELLIGENCE DIVISION', TITLE)
  console.log('%c' + GREETINGS[page], TEXT)
  console.log('%cStuck? Type hint() and press Enter.', TEXT)

  try {
    localStorage.setItem('batter-memo', 'Agents report to /banana. Do not tell the customers.')
  } catch {}
  fetch('/top-secret.txt', { cache: 'no-store' }).catch(() => {})

  let next = 0
  window.hint = () => {
    if (next < HINTS.length) {
      console.log(`%cHint ${next + 1} of ${HINTS.length}: ${HINTS[next]}`, TEXT)
      next++
    } else {
      console.log('%cThat’s every hint. Good luck, agent.', TEXT)
    }
  }
}
