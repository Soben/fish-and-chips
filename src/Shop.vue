<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

// Clue: click the sign 3 times and the tagline changes.
const signClicks = ref(0)

// Clue: the browser tab's title changes while you're looking at a different tab.
function onTabChange() {
  document.title = document.hidden ? 'Psst... go bananas' : 'Fish & Chips'
}
onMounted(() => document.addEventListener('visibilitychange', onTabChange))
onUnmounted(() => document.removeEventListener('visibilitychange', onTabChange))

// Edit the menu here.
const menu = [
  { name: 'Fish & Chips', desc: 'Beer-battered Atlantic cod with fries and coleslaw', price: '$14.99' },
  { name: 'Shrimp Basket', desc: 'Golden fried shrimp, fries and cocktail sauce', price: '$13.99' },
  { name: 'Catfish Basket', desc: 'Cornmeal-crusted catfish with hush puppies', price: '$13.49' },
  { name: 'Fish Sandwich', desc: 'Crispy cod on a toasted bun with lettuce and tartar sauce', price: '$10.49' },
  { name: 'Clam Strips', desc: 'New England style, with tartar sauce and lemon', price: '$11.99' },
  { name: 'Clam Chowder', desc: 'Creamy New England chowder, with oyster crackers', price: '$5.99' },
  // `tip` shows when you hover. `clue` is a hidden note for kids who look in the developer tools.
  { name: 'Salmon Plupé', desc: 'A house specialty. Ask for it by name', price: '$2.99', tip: 'The Director’s favorite', clue: 'director' },
  { name: 'Hush Puppies', desc: 'Six fried cornbread bites', price: '$4.99' },
  { name: 'Coleslaw', desc: 'Creamy and crunchy', price: '$3.49' },
  // The clue to the secret page at /banana. Agents type the name into the address bar.
  { name: 'Banana Fritter', desc: 'Agents know where to find this one', price: '$3.49', tip: 'Try it after the slash', clue: '/banana' },
]
</script>

<template>
  <div class="shop">
    <header>
      <img class="logo" :class="{ wiggle: signClicks >= 3 }" src="/logo.svg" alt="Shop logo" @click="signClicks++" />
      <h1>Fish &amp; Chips</h1>
      <p class="tagline">{{ signClicks >= 3 ? 'Agents know where to find the fritter' : 'Freshly fried every lunchtime' }}</p>
    </header>

    <main class="board">
      <h2>Menu</h2>
      <ul>
        <li v-for="item in menu" :key="item.name" :title="item.tip" :data-clue="item.clue">
          <div>
            <strong>{{ item.name }}</strong>
            <span>{{ item.desc }}</span>
          </div>
          <em>{{ item.price }}</em>
        </li>
      </ul>
    </main>

    <footer>
      Open lunchtimes. Cash, smiles and trading cards accepted.
      <!-- Goes to the /admin decoy, which turns down every sign-in -->
      <a class="staff" href="/admin">Staff login</a>
      <!-- Clue: invisible until someone selects all the text on the page -->
      <span class="invisible-ink" aria-hidden="true">Agents: the back office is at /banana</span>
    </footer>
  </div>
</template>

<style scoped>
.shop {
  min-height: 100vh;
  font-family: 'Trebuchet MS', 'Segoe UI', sans-serif;
  color: #12305c;
  background: repeating-linear-gradient(90deg, #fff 0 40px, #dbe9f7 40px 80px);
  padding: 2rem 1rem 3rem;
  text-align: center;
}
.logo {
  width: min(320px, 70vw);
  height: auto;
  border-radius: 50%;
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.2);
  background: #fff;
}
h1 {
  font-size: clamp(2.5rem, 8vw, 4.5rem);
  margin: 1rem 0 0;
  color: #c8102e;
  text-shadow: 3px 3px 0 #ffd23f;
}
.tagline {
  font-size: 1.25rem;
  margin: 0.25rem 0 2rem;
}
.board {
  max-width: 640px;
  margin: 0 auto;
  background: #1f2a24;
  color: #fff;
  border: 10px solid #8b5a2b;
  border-radius: 12px;
  padding: 1.5rem 2rem;
  text-align: left;
  box-shadow: 0 10px 30px rgb(0 0 0 / 0.3);
}
.board h2 {
  text-align: center;
  margin: 0 0 1rem;
  font-size: 2rem;
  color: #ffd23f;
}
ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
li {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px dashed rgb(255 255 255 / 0.3);
}
li:last-child { border-bottom: none; }
li strong { display: block; font-size: 1.2rem; }
li span { opacity: 0.75; font-size: 0.95rem; }
li em { font-style: normal; font-size: 1.2rem; color: #ffd23f; white-space: nowrap; }
footer {
  margin-top: 2rem;
  font-size: 0.95rem;
}
.staff {
  display: block;
  margin-top: 0.5rem;
  font-size: 0.85rem;
  color: inherit;
  opacity: 0.7;
}
.staff:hover { opacity: 1; }
.invisible-ink { display: block; margin-top: 0.5rem; color: transparent; }
.invisible-ink::selection { color: #c8102e; background: #ffd23f; }
.wiggle { animation: wiggle 0.6s ease-in-out 2; }
@keyframes wiggle {
  25% { transform: rotate(-8deg); }
  75% { transform: rotate(8deg); }
}
@media (prefers-reduced-motion: reduce) {
  .wiggle { animation: none; }
}
</style>
