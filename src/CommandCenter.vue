<script setup>
import { ref } from 'vue'

// The Director's tab. Only HADDOCK sees it (see DIRECTOR in Agency.vue).
defineProps({
  threat: String,
  autoThreat: Boolean,
  roster: Array, // [{ name, status, location }]
})
const emit = defineEmits(['set-threat', 'broadcast'])

const LEVELS = ['LOW', 'GUARDED', 'ELEVATED', 'HIGH']

// Edit the secret menu here. Only the Director can see it.
const SECRET_MENU = [
  { name: 'The Kraken Basket', desc: 'Every fish on the menu in one basket, for one very hungry agent', price: '$19.99' },
  { name: 'Electric Eel & Grouper Combo', desc: 'One of each, named after our two best agents. Comes with a little zap', price: '$15.99' },
  { name: 'Code Red Chowder', desc: 'Extra spicy. You have to order it in code', price: '$6.49' },
  { name: 'Double Agent Plupé', desc: 'Twice the Salmon Plupé for the same price', price: '$2.99' },
  { name: 'Invisible Fries', desc: 'You can’t see them, but they’re there', price: '$0.00' },
]

const message = ref('')
const sent = ref('')
function send() {
  const text = message.value.trim()
  if (!text) return
  emit('broadcast', text)
  sent.value = 'Sent. It’s at the top of the Security Log.'
  message.value = ''
}
</script>

<template>
  <div class="cmd">
    <p class="intro">Director’s eyes only. Field agents can’t see this tab.</p>

    <section>
      <h4>FIELD AGENTS</h4>
      <table>
        <tr><th>AGENT</th><th>STATUS</th><th>LAST SEEN</th></tr>
        <tr v-for="a in roster" :key="a.name">
          <td>{{ a.name }}</td>
          <td :class="{ standby: a.status !== 'IN FIELD' }">{{ a.status }}</td>
          <td>{{ a.location }}</td>
        </tr>
      </table>
    </section>

    <section>
      <h4>SET THREAT LEVEL</h4>
      <div class="buttons">
        <button
          v-for="l in LEVELS"
          :key="l"
          :class="[l, { on: !autoThreat && threat === l }]"
          @click="emit('set-threat', l)"
        >{{ l }}</button>
        <button :class="{ on: autoThreat }" @click="emit('set-threat', null)">AUTO</button>
      </div>
      <p class="note">AUTO lets the threat level change on its own every few seconds.</p>
    </section>

    <section>
      <h4>BROADCAST TO AGENTS</h4>
      <form @submit.prevent="send">
        <input v-model="message" maxlength="80" placeholder="Agents report to the bike shed" @input="sent = ''" />
        <button type="submit">SEND</button>
      </form>
      <p v-if="sent" class="note">{{ sent }}</p>
    </section>

    <section>
      <h4>SECRET MENU</h4>
      <ul class="menu">
        <li v-for="item in SECRET_MENU" :key="item.name">
          <div>
            <strong>{{ item.name.toUpperCase() }}</strong>
            <span>{{ item.desc }}</span>
          </div>
          <em>{{ item.price }}</em>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.cmd {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 1rem;
  font-size: 0.9rem;
  line-height: 1.6;
}
.cmd > * { max-width: 720px; }
.intro { margin: 0; color: #ff3b3b; letter-spacing: 0.1em; }
h4 { margin: 1.5rem 0 0.5rem; font-size: 0.8rem; letter-spacing: 0.3em; border-bottom: 1px dashed rgb(51 255 136 / 0.4); padding-bottom: 0.25rem; }
.note { margin: 0.5rem 0 0; font-size: 0.8rem; opacity: 0.7; }

table { border-collapse: collapse; width: 100%; }
th { text-align: left; font-size: 0.7rem; letter-spacing: 0.15em; opacity: 0.7; font-weight: normal; }
th, td { padding: 0.3rem 1rem 0.3rem 0; }
.standby { color: #ffe066; }

button, input {
  font: inherit;
  color: inherit;
  text-shadow: inherit;
  background: transparent;
  border: 1px solid rgb(51 255 136 / 0.5);
  padding: 0.35rem 0.75rem;
}
button { cursor: pointer; letter-spacing: 0.15em; }
button:hover, button:focus-visible { border-color: var(--green); background: rgb(51 255 136 / 0.08); }
button.on { background: var(--green); color: #000; text-shadow: none; }
.buttons { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.GUARDED { color: #ffe066; border-color: #ffe066; }
.ELEVATED { color: #ffa94d; border-color: #ffa94d; }
.HIGH { color: #ff3b3b; border-color: #ff3b3b; }
.GUARDED.on { background: #ffe066; color: #000; }
.ELEVATED.on { background: #ffa94d; color: #000; }
.HIGH.on { background: #ff3b3b; color: #000; }

form { display: flex; gap: 0.5rem; }
input { flex: 1; min-width: 0; background: rgb(0 0 0 / 0.5); color: var(--green); }
input::placeholder { color: rgb(51 255 136 / 0.4); }

.menu { list-style: none; padding: 0; margin: 0; }
.menu li { display: flex; justify-content: space-between; align-items: baseline; gap: 1rem; padding: 0.5rem 0; border-bottom: 1px dashed rgb(51 255 136 / 0.25); }
.menu li:last-child { border-bottom: none; }
.menu strong { display: block; letter-spacing: 0.1em; }
.menu span { font-size: 0.8rem; opacity: 0.75; }
.menu em { font-style: normal; white-space: nowrap; }
</style>
