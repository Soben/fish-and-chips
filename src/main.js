import { createApp } from 'vue'
import Shop from './Shop.vue'
import Agency from './Agency.vue'
import Login from './Login.vue'
import { showClues } from './clues.js'

// The secret page. Change this to move the spy login to a different URL.
const SECRET_PATH = '/banana'

// ponytail: three pages, so no vue-router. Add it if the site gets more pages.
const path = location.pathname.replace(/\/+$/, '')

if (path === SECRET_PATH || path === '/admin') document.title = 'Sign In'

// /admin is a decoy: Login with no `check` rejects every password.
// After 3 failed tries it shows this hint about the real page.
const ADMIN_HINT = 'Still locked out? You might be at the wrong door. Real agents go bananas.'

if (path === SECRET_PATH) {
  createApp(Agency).mount('#app')
  showClues('secret')
} else if (path === '/admin') {
  createApp(Login, { hint: ADMIN_HINT }).mount('#app')
  showClues('admin')
} else {
  createApp(Shop).mount('#app')
  showClues('shop')
}
