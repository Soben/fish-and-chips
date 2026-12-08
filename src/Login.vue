<script setup>
import { ref } from 'vue'

// `check(password, username)` returns true to let the person in.
// With no `check`, every sign-in fails. That is the /admin decoy.
// `hint` replaces the error message from the 3rd failed try on. /admin uses it to point at /banana.
// `forgotHints` are shown one at a time when "Forgot your password?" is clicked. /banana uses them.
// Nothing typed here is sent or stored.
const props = defineProps({ check: Function, hint: String, forgotHints: Array })
const emit = defineEmits(['success'])

const username = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)
const failures = ref(0)

let forgotCount = 0
function forgot() {
  const hints = props.forgotHints
  error.value = hints?.length
    ? hints[forgotCount++ % hints.length]
    : 'Password reset is turned off. Contact the shop manager.'
}

async function submit() {
  busy.value = true
  error.value = ''
  const ok = props.check ? await props.check(password.value, username.value) : false
  await new Promise(r => setTimeout(r, 700)) // fake server delay, so it feels real
  busy.value = false
  if (ok) return emit('success', username.value)
  password.value = ''
  failures.value++
  if (props.hint && failures.value >= 3) error.value = props.hint
  else if (failures.value >= 2) error.value = 'Invalid username or password. Please check your spelling and try again.'
  else error.value = 'Invalid username or password.'
}
</script>

<template>
  <div class="page">
    <form class="card" @submit.prevent="submit">
      <img class="logo" src="/logo.svg" alt="Fish &amp; Chips" />

      <label for="username">Username or Email</label>
      <input id="username" v-model="username" autocomplete="off" autofocus required />

      <label for="password">Password</label>
      <input id="password" v-model="password" type="password" autocomplete="off" required />

      <div class="row">
        <label class="keep"><input type="checkbox" /> Keep me signed in</label>
        <a href="#" @click.prevent="forgot">Forgot your password?</a>
      </div>

      <button type="submit" :disabled="busy">{{ busy ? 'Signing in…' : 'Sign in' }}</button>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
    </form>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: #f3f7fc;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  font-size: 14px;
  color: #3f4d5a;
}
.card {
  width: 100%;
  max-width: 340px;
  display: flex;
  flex-direction: column;
}
.logo {
  width: 110px;
  height: auto;
  align-self: center;
  margin-bottom: 1.75rem;
}
label {
  font-weight: 600;
  margin-bottom: 0.35rem;
}
input:not([type='checkbox']) {
  font: inherit;
  padding: 0.55rem 0.7rem;
  margin-bottom: 1rem;
  border: 1px solid rgb(96 125 159 / 0.35);
  border-radius: 4px;
  background: #fbfcfe;
}
input:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 1px;
}
.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
  font-size: 13px;
}
.keep { font-weight: 400; margin: 0; display: flex; gap: 0.35rem; align-items: center; }
a { color: #2563eb; text-decoration: none; }
a:hover { text-decoration: underline; }
button {
  font: inherit;
  font-weight: 600;
  padding: 0.65rem;
  border: 0;
  border-radius: 4px;
  background: #e12d39;
  color: #fff;
  cursor: pointer;
}
button:hover { background: #c81e2b; }
button:disabled { opacity: 0.6; cursor: default; }
.error {
  color: #cf1124;
  text-align: center;
  margin: 1rem 0 0;
}
</style>
