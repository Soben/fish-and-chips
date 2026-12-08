<script setup>
import { ref, computed, onUnmounted } from 'vue'
import Login from './Login.vue'
import GearLab from './GearLab.vue'
import CommandCenter from './CommandCenter.vue'

const AGENCY = 'B.A.T.T.E.R. INTELLIGENCE DIVISION'

// SHA-256 of the passwords (lowercase).
// To change one, run:  printf %s 'newpassword' | shasum -a 256
// and paste the output here.
// Agents' password: chips
// ponytail: the check runs in the browser, so a person who reads the page source can get past it. Fine for a lunchtime spy ring; do not protect real secrets with it.
const PASSWORD_HASH = 'd9705d8ee25f3f783a0c0a5e4b15bd7f6279dcfe11fa053504b2c14c5fb2a8b9'
// Director's password: plupe (accents don't matter, so plupé works too)
const DIRECTOR_PASSWORD_HASH = 'f1a248794437d3e9899c8942c0b099cfb663612e691939c982a781cf08ce747f'

// The field agents. They appear in the Security Log and can sign in.
const AGENTS = ['EEL', 'GROUPER']
// The Director can also sign in, and gets the extra COMMAND tab.
const DIRECTOR = 'SALMON' // after the Salmon Plupé on the menu
const canSignIn = name => AGENTS.includes(name) || name === DIRECTOR

// Shown one at a time when someone clicks "Forgot your password?" on /banana.
const FORGOT_HINTS = [
  'Agent password hint: it comes with fish at this restaurant.',
  'Director hint: your code name and password are both in the house specialty.',
]

// 'login' -> 'boot' -> 'dash'
const saved = sessionStorage.getItem('agent') || ''
const stage = ref(canSignIn(saved) ? 'dash' : 'login')
const agentName = ref(canSignIn(saved) ? saved : '')
const isDirector = computed(() => agentName.value === DIRECTOR)
const bootLines = ref([])
const tab = ref('log') // 'log', 'gear' or 'command'

const sleep = ms => new Promise(r => setTimeout(r, ms))

// Only AGENTS and DIRECTOR can sign in. Case and accents don't matter.
// The agents share one password. The Director has their own.
const plain = text => text.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const codeName = username => plain(username).toUpperCase()

async function checkLogin(password, username) {
  const name = codeName(username)
  if (!canSignIn(name)) return false
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(plain(password).toLowerCase()))
  const hash = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
  return hash === (name === DIRECTOR ? DIRECTOR_PASSWORD_HASH : PASSWORD_HASH)
}

async function onSuccess(username) {
  agentName.value = codeName(username)
  stage.value = 'boot'
  for (const line of [
    'Verifying agent credentials...',
    'Disabling fryer camouflage...',
    'Decrypting secret menu...',
    'Unlocking gadget lab...',
    'Establishing satellite uplink...',
    ...(isDirector.value ? ['DIRECTOR CLEARANCE CONFIRMED. Unlocking command center...'] : []),
    `ACCESS GRANTED. Welcome, ${isDirector.value ? 'Director' : 'Agent'} ${agentName.value}.`,
  ]) {
    bootLines.value.push(line)
    await sleep(450)
  }
  await sleep(600)
  sessionStorage.setItem('agent', agentName.value)
  stage.value = 'dash'
  start()
}

function logout() {
  sessionStorage.removeItem('agent')
  location.href = '/'
}

// ---- Fake data for the dashboard ----
const pick = a => a[Math.floor(Math.random() * a.length)]
const num = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
const hex = n => Array.from({ length: n }, () => num(0, 15).toString(16)).join('').toUpperCase()
const ip = () => `${num(10, 250)}.${num(0, 255)}.${num(0, 255)}.${num(1, 254)}`

const PLACES = ['Cafeteria', 'Playground Sector 7', 'Library', 'Gym', 'Bike Shed', 'Front Office', 'Fryer Room', 'Field']

const EVENTS = [
  ['INFO', () => `Agent ${pick(AGENTS)} checked in from ${pick(PLACES)}`],
  ['INFO', () => `Encrypted transmission received (${num(128, 8192)} bytes)`],
  ['INFO', () => `Satellite uplink ${pick(['stable', 'realigned', 'recalibrated', 'boosted'])}`],
  ['INFO', () => `Decryption of file ${hex(8)} complete`],
  ['INFO', () => `Handshake with relay node ${ip()} OK`],
  ['OK', () => `Firewall blocked intrusion attempt from ${ip()}`],
  ['OK', () => `Cover story verified: customer ordered ${num(1, 4)}x fries`],
  ['OK', () => `Badge ${hex(4)}-${hex(4)} authenticated`],
  ['WARN', () => `Motion detected near ${pick(PLACES)}`],
  ['WARN', () => `Unusual teacher activity in ${pick(PLACES)}`],
  ['WARN', () => `Signal interference on channel ${num(1, 99)}`],
  ['ALERT', () => `Unknown device scanning port ${num(1000, 65535)}`],
  ['ALERT', () => `Lunch bell in ${num(2, 15)} minutes. Agents to positions.`],
  // Clues about the Director's account
  ['INFO', () => 'Rumor: the Director orders the house specialty every day'],
  ['INFO', () => 'Intercepted note from the kitchen: "Ask for it by name"'],
]

const logs = ref([])
const clock = ref('')
const threat = ref('LOW')
const autoThreat = ref(true) // false once the Director picks a level
// The shop's status follows the threat level.
const frontStatus = computed(() => ({ ELEVATED: 'LIMITED HOURS', HIGH: 'CLOSED' })[threat.value] || 'NOMINAL')
const agentsOnline = ref(num(1, AGENTS.length))
const lastSeen = ref(AGENTS.map(() => pick(PLACES)))
const roster = computed(() => AGENTS.map((name, i) => ({
  name,
  status: i < agentsOnline.value ? 'IN FIELD' : 'STANDBY',
  location: lastSeen.value[i],
})))
const intercepted = ref(num(10000, 50000))
let timers = []
let nextId = 0

function pushLog(level, text) {
  logs.value.unshift({ id: nextId++, time: new Date().toLocaleTimeString([], { hour12: false }), level, text })
  logs.value.length = Math.min(logs.value.length, 150)
}

function addLog() {
  const [level, text] = pick(EVENTS)
  pushLog(level, text())
  intercepted.value += num(1, 40)
  timers.push(setTimeout(addLog, num(300, 1400)))
}

function start() {
  const tick = () => (clock.value = new Date().toISOString().slice(11, 19) + ' UTC')
  tick()
  timers.push(setInterval(tick, 1000))
  timers.push(setInterval(() => {
    if (autoThreat.value) threat.value = pick(['LOW', 'LOW', 'GUARDED', 'ELEVATED', 'HIGH'])
    agentsOnline.value = num(1, AGENTS.length)
    lastSeen.value = AGENTS.map(() => pick(PLACES))
  }, 6000))
  addLog()
}

// Director controls. `level` is null for AUTO.
function setThreat(level) {
  autoThreat.value = !level
  if (level) {
    threat.value = level
    pushLog('HQ', `Director set threat level to ${level}`)
  }
}
const broadcast = text => pushLog('HQ', `Director ${DIRECTOR}: ${text}`)

if (stage.value === 'dash') start()
onUnmounted(() => timers.forEach(clearTimeout))
</script>

<template>
  <!-- Looks like a boring shop admin login, same as the /admin decoy -->
  <Login v-if="stage === 'login'" :check="checkLogin" :forgot-hints="FORGOT_HINTS" @success="onSuccess" />

  <div v-else class="hq">
    <div v-if="stage === 'boot'" class="boot">
      <div class="seal">&#9673;</div>
      <div v-for="line in bootLines" :key="line">&gt; {{ line }}</div>
    </div>

    <!-- Dashboard -->
    <div v-else class="dash">
      <header>
        <span class="blink">&#9679;</span> CLASSIFIED // {{ AGENCY }}
        <span class="right">{{ isDirector ? 'DIRECTOR' : 'AGENT' }} {{ agentName }} · {{ clock }} <button @click="logout">LOGOUT</button></span>
      </header>

      <aside>
        <div class="radar"><div class="sweep"></div></div>

        <div class="stat">
          <label>THREAT LEVEL</label>
          <strong :class="threat">{{ threat }}</strong>
        </div>
        <div class="stat">
          <label>AGENTS IN FIELD</label>
          <strong>{{ agentsOnline }} / {{ AGENTS.length }}</strong>
        </div>
        <div class="stat">
          <label>PACKETS INTERCEPTED</label>
          <strong>{{ intercepted.toLocaleString() }}</strong>
        </div>
        <div class="stat">
          <label>FRONT OPERATION</label>
          <strong :class="threat">FISH &amp; CHIPS: {{ frontStatus }}</strong>
        </div>
      </aside>

      <main>
        <nav class="tabs">
          <button :class="{ on: tab === 'log' }" :aria-pressed="tab === 'log'" @click="tab = 'log'">SECURITY LOG</button>
          <button :class="{ on: tab === 'gear' }" :aria-pressed="tab === 'gear'" @click="tab = 'gear'">GADGET LAB</button>
          <button v-if="isDirector" :class="{ on: tab === 'command' }" :aria-pressed="tab === 'command'" @click="tab = 'command'">COMMAND</button>
        </nav>
        <div v-if="tab === 'log'" class="log">
          <div v-for="l in logs" :key="l.id" class="line">
            <span class="t">[{{ l.time }}]</span>
            <span :class="['lvl', l.level]">{{ l.level }}</span>
            {{ l.text }}
          </div>
        </div>
        <GearLab v-else-if="tab === 'gear'" />
        <CommandCenter
          v-else
          :threat="threat"
          :auto-threat="autoThreat"
          :roster="roster"
          @set-threat="setThreat"
          @broadcast="broadcast"
        />
      </main>
    </div>
  </div>
</template>

<style scoped>
.hq {
  --green: #33ff88;
  min-height: 100vh;
  background: radial-gradient(circle at 50% 0%, #062014, #000 70%);
  color: var(--green);
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  text-shadow: 0 0 6px rgb(51 255 136 / 0.6);
  position: relative;
  overflow: hidden;
}
/* CRT scanlines */
.hq::after {
  content: '';
  position: fixed;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(0deg, rgb(0 0 0 / 0.25) 0 1px, transparent 1px 3px);
}

/* Boot sequence after sign-in */
.boot {
  max-width: 520px;
  margin: 0 auto;
  padding: 20vh 1.5rem 2rem;
  line-height: 1.8;
}
.seal { font-size: 4rem; text-align: center; animation: pulse 2s infinite; }
.boot div { animation: fadein 0.3s; }
button {
  font: inherit;
  color: var(--green);
  background: transparent;
  border: 1px solid var(--green);
  letter-spacing: 0.2em;
}
button:hover { background: var(--green); color: #000; }

/* Dashboard */
.dash {
  display: grid;
  grid-template-columns: 280px 1fr;
  grid-template-rows: auto 1fr;
  height: 100vh;
  gap: 1rem;
  padding: 1rem;
}
header {
  grid-column: 1 / -1;
  border: 1px solid var(--green);
  padding: 0.5rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  letter-spacing: 0.15em;
}
header .right { margin-left: auto; display: flex; gap: 1rem; align-items: center; }
header button { padding: 0.25rem 0.75rem; cursor: pointer; }
aside { display: flex; flex-direction: column; gap: 1rem; }
.stat { border: 1px solid rgb(51 255 136 / 0.4); padding: 0.75rem; }
.stat label { display: block; font-size: 0.7rem; opacity: 0.7; letter-spacing: 0.15em; }
.stat strong { font-size: 1.2rem; }
.GUARDED { color: #ffe066; }
.ELEVATED { color: #ffa94d; }
.HIGH { color: #ff3b3b; animation: pulse 1s infinite; }

.radar {
  aspect-ratio: 1;
  border-radius: 50%;
  border: 1px solid var(--green);
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle, transparent 24%, rgb(51 255 136 / 0.3) 25%, transparent 26%, transparent 49%, rgb(51 255 136 / 0.3) 50%, transparent 51%, transparent 74%, rgb(51 255 136 / 0.3) 75%, transparent 76%),
    linear-gradient(rgb(51 255 136 / 0.3), rgb(51 255 136 / 0.3)) center / 1px 100% no-repeat,
    linear-gradient(rgb(51 255 136 / 0.3), rgb(51 255 136 / 0.3)) center / 100% 1px no-repeat;
}
.sweep {
  position: absolute;
  inset: 0;
  background: conic-gradient(rgb(51 255 136 / 0.5), transparent 25%);
  animation: spin 3s linear infinite;
}

main { border: 1px solid var(--green); display: flex; flex-direction: column; min-height: 0; }
/* Tabs: Security Log and Gadget Lab */
.tabs { display: flex; flex-wrap: wrap; border-bottom: 1px solid var(--green); }
.tabs button { border: 0; border-right: 1px solid var(--green); padding: 0.5rem 1rem; font-size: 0.9rem; letter-spacing: 0.3em; cursor: pointer; }
.tabs button.on { background: var(--green); color: #000; text-shadow: none; }
.log { overflow-y: auto; padding: 0.5rem 1rem; font-size: 0.85rem; line-height: 1.6; }
.line { animation: fadein 0.4s; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.t { opacity: 0.6; }
.lvl { display: inline-block; width: 6ch; }
.lvl.OK { color: #7cf; }
.lvl.WARN { color: #ffe066; }
.lvl.ALERT { color: #ff3b3b; }
.lvl.HQ { color: #ff7ad9; }
.blink { animation: pulse 1s infinite; color: #ff3b3b; }

@media (max-width: 720px) {
  .dash { grid-template-columns: 1fr; height: auto; }
  .radar { width: 60%; margin: 0 auto; }
  .log { max-height: 60vh; }
}

@keyframes spin { to { transform: rotate(1turn); } }
@keyframes pulse { 50% { opacity: 0.3; } }
@keyframes fadein { from { opacity: 0; transform: translateX(-8px); } }

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; }
}
</style>
