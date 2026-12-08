<script setup>
import { ref, computed, watch } from 'vue'

// Edit the gadgets here. `adult` is the reason a grown-up should help, or '' for none.
// The decoder wheel has `decoder: true`, which adds the working Field Decoder under its steps.
const GEAR = [
  {
    id: 'GEAR-001',
    name: 'Invisible Ink',
    code: 'LEMON DROP',
    level: 'ROOKIE',
    time: '15 MIN',
    adult: 'for the heating step at the end.',
    purpose: 'Write a message that looks like a blank page until your contact warms it up.',
    materials: ['Half a lemon', 'A small bowl', 'A cotton swab or thin paintbrush', 'White paper', 'A hair dryer or a lamp with a warm bulb'],
    steps: [
      'Squeeze the lemon juice into the bowl and add a few drops of water so it spreads easily.',
      'Dip the swab in the juice and write your message on the paper in big letters. Thin lines are hard to read later.',
      'Let the paper dry completely. The message disappears as it dries.',
      'To read it, have an adult warm the paper with a hair dryer on high or hold it near a warm light bulb. The words turn brown.',
    ],
    tip: 'Write a boring note in pencil on the same page, like a grocery list, so nobody suspects there’s a second message.',
  },
  {
    id: 'GEAR-002',
    name: 'Periscope',
    code: 'SNORKEL',
    level: 'FIELD AGENT',
    time: '45 MIN',
    adult: 'for cutting the windows, since carton cardboard is tough.',
    purpose: 'See over a couch or around a corner without showing your face.',
    materials: ['Two empty half-gallon milk or juice cartons, rinsed and dry', 'Two small mirrors about 3 inches across (plastic craft mirrors are safest)', 'Scissors', 'Strong tape', 'A ruler'],
    steps: [
      'Cut the tops off both cartons and tape the open ends together to make one long box.',
      'Near the top of the box, cut a square window about 3 inches wide on the front side. Near the bottom, cut a window the same size on the back side.',
      'Slide one mirror in through the top window and tape it at a slant, shiny side facing down and out toward the window. It should lean like a playground slide.',
      'Tape the second mirror inside the bottom window the same way, shiny side facing up and out toward the bottom window.',
      'Look into the bottom window. If you can’t see out the top, nudge the mirrors until the view lines up, then tape them down for good.',
    ],
    tip: 'Raise it slowly over the edge. Fast movement gets noticed.',
  },
  {
    id: 'GEAR-003',
    name: 'Decoder Wheel',
    code: 'SCRAMBLER',
    level: 'ROOKIE',
    time: '30 MIN',
    adult: '',
    purpose: 'Turn a message into scrambled letters that only your team can read.',
    materials: ['Two paper plates', 'A brass paper fastener', 'A marker', 'Scissors'],
    steps: [
      'Trim one plate so it’s about an inch smaller all the way around than the other.',
      'Write the alphabet, A to Z, around the edge of the big plate. Mark the spots for 12, 3, 6 and 9 o’clock first, then fit six or seven letters into each quarter.',
      'Set the small plate on top and write A to Z around its edge, one letter under each letter on the big plate.',
      'Push the fastener through the center of both plates and spread its legs on the back so the small plate spins.',
      'Pick a secret number with your team, like 3. Turn the small plate so its A sits under the big plate’s D (three letters along).',
      'To write in code, find each letter of your message on the small plate and write down the big-plate letter beside it. To decode, find each letter on the big plate and write down the small-plate letter.',
    ],
    tip: 'Change the secret number every week, and tell it to your team in person. Never put it in the coded note.',
    decoder: true,
  },
  {
    id: 'GEAR-004',
    name: 'Fingerprint Kit',
    code: 'SMUDGE',
    level: 'ROOKIE',
    time: '10 MIN',
    adult: '',
    purpose: 'Find out who’s been touching your stuff.',
    materials: ['Cocoa powder', 'A soft makeup brush or clean paintbrush', 'Clear tape', 'White index cards'],
    steps: [
      'Find a print on something smooth and shiny, like a drinking glass, a mirror or a window. Practice by pressing your own finger on a glass first. Ask before you dust anything that isn’t yours.',
      'Sprinkle a tiny pinch of cocoa over the spot. Less is better.',
      'Brush the extra powder away with soft, light strokes until the swirls of the print show up.',
      'Press a strip of clear tape over the print, smooth it down and peel it off slowly.',
      'Stick the tape to an index card and write the date and the place you found it.',
    ],
    tip: 'Collect a print from everyone in your house for your files, so you have something to compare against.',
  },
  {
    id: 'GEAR-005',
    name: 'Door Alarm',
    code: 'RATTLESNAKE',
    level: 'ROOKIE',
    time: '10 MIN',
    adult: '',
    purpose: 'Know the second someone opens your door.',
    materials: ['An empty plastic bottle with its cap', 'A handful of coins or jingle bells', 'About 2 feet of string'],
    steps: [
      'Drop the coins or bells into the bottle and screw the cap on tight.',
      'Tie one end of the string around the neck of the bottle.',
      'Tie the other end to the inside doorknob of your room so the bottle hangs a few inches below it.',
      'Close the door gently on your way out. When someone opens it, the bottle swings and rattles.',
    ],
    tip: 'For a silent version, tuck a tiny scrap of paper into the gap by the door hinge when you leave. If it’s on the floor when you get back, someone opened the door.',
  },
  {
    id: 'GEAR-006',
    name: 'Cup Phone',
    code: 'STRING THEORY',
    level: 'FIELD AGENT',
    time: '15 MIN',
    adult: '',
    purpose: 'Talk to your partner from across the yard without a cell phone.',
    materials: ['Two paper cups', 'About 30 feet of string (kite string works best)', 'Two paper clips', 'A sharp pencil'],
    steps: [
      'Poke a small hole in the bottom of each cup with the pencil.',
      'Push one end of the string through the bottom of a cup from the outside in, and tie it to a paper clip so it can’t slip back out.',
      'Do the same with the other end of the string and the second cup.',
      'Each agent takes a cup and walks away until the string is tight. It has to stay tight and can’t touch anything.',
      'One agent talks into their cup while the other holds theirs to their ear. Take turns.',
    ],
    tip: 'Agree on a sign-off word like “over” so you both know when to switch from talking to listening.',
  },
]

const openId = ref(null)
const open = computed(() => GEAR.find(g => g.id === openId.value))
const labEl = ref(null)
watch(openId, () => { if (labEl.value) labEl.value.scrollTop = 0 })

// Field Decoder: shifts letters the same way the paper wheel does.
const msg = ref('MEET BEHIND THE FRYER AT NOON')
const shift = ref(3)
const decode = ref(false)
const output = computed(() => {
  const n = (((decode.value ? -1 : 1) * (Number(shift.value) || 0)) % 26 + 26) % 26
  return msg.value.toUpperCase().replace(/[A-Z]/g, c => String.fromCharCode(((c.charCodeAt(0) - 65 + n) % 26) + 65))
})
</script>

<template>
  <div ref="labEl" class="lab">
    <template v-if="!open">
      <p class="intro">Approved builds for agents in the field. Open a file for the materials and build steps.</p>
      <div class="grid">
        <button v-for="g in GEAR" :key="g.id" class="file" @click="openId = g.id">
          <span class="small">{{ g.id }} · {{ g.level }}</span>
          <strong>{{ g.name.toUpperCase() }}</strong>
          <span class="small">CODENAME: {{ g.code }}</span>
          <span class="purpose">{{ g.purpose }}</span>
        </button>
      </div>
    </template>

    <article v-else class="dossier">
      <button class="back" @click="openId = null">&lt; ALL GEAR</button>
      <h3>{{ open.id }} // {{ open.name.toUpperCase() }}</h3>
      <p class="small">CODENAME: {{ open.code }} · CLEARANCE: {{ open.level }} · BUILD TIME: {{ open.time }}</p>
      <p>{{ open.purpose }}</p>
      <p v-if="open.adult" class="adult">ADULT HELPER NEEDED {{ open.adult }}</p>

      <h4>MATERIALS</h4>
      <ul>
        <li v-for="m in open.materials" :key="m">{{ m }}</li>
      </ul>

      <h4>BUILD STEPS</h4>
      <ol>
        <li v-for="s in open.steps" :key="s">{{ s }}</li>
      </ol>

      <section v-if="open.decoder" class="tool">
        <h4>FIELD DECODER</h4>
        <p>Check your wheel here. With the same secret number, you should get the same letters.</p>
        <label class="stack">
          MESSAGE
          <textarea v-model="msg" rows="2" spellcheck="false"></textarea>
        </label>
        <div class="row">
          <label>SECRET NUMBER <input v-model.number="shift" type="number" min="1" max="25" /></label>
          <label><input v-model="decode" type="radio" :value="false" /> ENCODE</label>
          <label><input v-model="decode" type="radio" :value="true" /> DECODE</label>
        </div>
        <output>{{ output }}</output>
      </section>

      <h4>FIELD TIP</h4>
      <p>{{ open.tip }}</p>
    </article>
  </div>
</template>

<style scoped>
.lab {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 1rem;
  font-size: 0.9rem;
  line-height: 1.6;
}
.intro { margin: 0 0 1rem; opacity: 0.8; }
.small { font-size: 0.7rem; letter-spacing: 0.15em; opacity: 0.7; }

button {
  font: inherit;
  color: inherit;
  text-shadow: inherit;
  background: transparent;
  border: 1px solid rgb(51 255 136 / 0.4);
  cursor: pointer;
  text-align: left;
}
button:hover, button:focus-visible { border-color: var(--green); background: rgb(51 255 136 / 0.08); }

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
}
.file {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.85rem;
}
.file strong { font-size: 1.1rem; letter-spacing: 0.1em; }
.purpose { font-size: 0.8rem; margin-top: 0.25rem; }

.dossier { max-width: 720px; }
.back { padding: 0.25rem 0.75rem; letter-spacing: 0.2em; margin-bottom: 1rem; }
h3 { margin: 0; letter-spacing: 0.15em; }
h4 { margin: 1.5rem 0 0.5rem; font-size: 0.8rem; letter-spacing: 0.3em; border-bottom: 1px dashed rgb(51 255 136 / 0.4); padding-bottom: 0.25rem; }
.dossier p { margin: 0.5rem 0; }
ul, ol { margin: 0; padding-left: 1.5rem; }
li { margin-bottom: 0.4rem; }
.adult { color: #ffe066; border: 1px solid #ffe066; padding: 0.4rem 0.75rem; }

.tool { border: 1px solid var(--green); padding: 0 1rem 1rem; margin-top: 1.5rem; }
.tool h4 { border: 0; }
.stack { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.75rem; letter-spacing: 0.15em; }
.row { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; margin: 0.75rem 0; font-size: 0.75rem; letter-spacing: 0.15em; }
textarea, input[type='number'] {
  font: inherit;
  font-size: 0.9rem;
  color: var(--green);
  background: rgb(0 0 0 / 0.5);
  border: 1px solid rgb(51 255 136 / 0.5);
  padding: 0.4rem 0.5rem;
  resize: vertical;
}
input[type='number'] { width: 4.5rem; margin-left: 0.5rem; }
input[type='radio'] { accent-color: var(--green); }
output {
  display: block;
  padding: 0.6rem 0.75rem;
  border: 1px dashed var(--green);
  font-size: 1.1rem;
  letter-spacing: 0.2em;
  word-break: break-word;
  min-height: 2.6rem;
}
</style>
