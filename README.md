# Fish & Chips

This is a small website my daughter and I made together for fun. On the surface it's the homepage of a made-up American fish shop. Hidden behind it is the headquarters of a spy agency that uses the shop as its cover, complete with a secret sign-in page, a blinking security log and instructions for building real spy gear at home.

It was vibe coded with [Claude Code](https://claude.com/claude-code), Anthropic's AI coding assistant, one idea at a time. Nothing here is meant to be serious, polished or secure.

You can see it live at **https://fish-shop.surge.sh**.

## What's on the site

### The shop

The homepage is a menu board for a lunchtime fish fry, with prices in US dollars. Most of it is what you'd expect (fish and chips, a shrimp basket, clam chowder, hush puppies), plus two items worth a closer look:

- **Salmon Plupé** is a dish that doesn't exist. It's on the menu because it sounded funny, and it costs $2.99.
- **Banana Fritter** is the clue for agents. Its description says "Agents know where to find this one," which is a reminder that the real sign-in page lives at `/banana`.

The footer has a "Staff login" link for anyone snooping around.

### The decoy sign-in

The Staff login link goes to `/admin`, a sign-in page that looks real and turns down every username and password. The error message gets a little more helpful each time. After the third failed try, it says: "Still locked out? You might be at the wrong door. Real agents go bananas."

### Agency headquarters

The real sign-in lives at `/banana`, and nothing on the site links to it. It looks exactly like the decoy until an agent signs in with a valid code name and password. Then the screen plays a short startup sequence ("Disabling fryer camouflage...") and opens the headquarters of the **B.A.T.T.E.R. Intelligence Division**: a green, glowing, old-computer-style dashboard with a spinning radar.

There are two field agents, **EEL** and **GROUPER**, and one Director, **SALMON** (named after the Salmon Plupé on the menu, whose description says to ask for it by name). The agents share a password, and the Director has a separate one. Both passwords are in a comment near the top of `src/Agency.vue`.

The left side of the dashboard shows the threat level, how many agents are in the field, a running count of intercepted messages and the status of the fish shop out front. The shop's status follows the threat level, so it's open as usual at Low or Guarded, on limited hours at Elevated and closed at High.

The main panel has these tabs:

- **Security Log** scrolls a made-up stream of agency activity: agents checking in from the bike shed, blocked hackers, unusual teacher activity in the library and warnings that the lunch bell is about to ring.
- **Gadget Lab** has step-by-step instructions for six gadgets you can build at home from household stuff (see below).
- **Command** only shows up for SALMON. The Director can see where each agent was last spotted, set the threat level by hand, post a message to the Security Log and read the shop's secret menu (the Kraken Basket, Code Red Chowder, Invisible Fries and a few others).

The Director's messages only appear on the Director's own screen, since the site has no server behind it to pass them along to other agents.

### Clues for agents

The site leaves a trail of clues for kids who need help finding their way in. Some are on the page and some only show up for kids curious enough to open the browser's developer tools.

On the page:

- The **Banana Fritter** on the menu points to `/banana`, and hovering over it says "Try it after the slash."
- Hovering over the **Salmon Plupé** says "The Director's favorite."
- After three failed tries on the fake `/admin` sign-in, the error message suggests going bananas.
- On the real sign-in at `/banana`, each click on "Forgot your password?" gives a hint, first for the agents and then for the Director.
- Once agents are inside, the Security Log now and then passes along rumors about the Director.
- Clicking the shop sign three times makes it wiggle and changes the tagline to "Agents know where to find the fritter."
- Switching to a different browser tab changes the homepage's tab title to "Psst... go bananas."
- The homepage footer has a line of invisible ink. Selecting all the text on the page (Ctrl+A, or Command+A on a Mac) makes it show up.

In the developer tools:

- The **Console** greets visitors on every page and invites them to type `hint()`. Each time they do, they get the next of five hints, in order: where the secret page is, the agent code names, the agent password, the Director's code name and the Director's password.
- The **Elements** panel shows a note to staff hidden in the page ("The fritter knows where") and a `data-clue` label on the two menu items that matter.
- The **Application** panel has a memo saved under Local Storage, named `batter-memo`.
- The **Network** panel shows every page quietly loading `top-secret.txt`. Opening it gives away almost everything in plain words: the secret page, the code names and the agent password. The Director's password stays classified.
- The site's `robots.txt` file, the list that tells search engines which pages to skip, tells them to skip `/banana`.

### The Gadget Lab

Every gadget in the lab is a real project you can build with things from around the house. Each one has a materials list, numbered steps and a tip for using it in the field. Two of them need a grown-up's help, and the site says so in a yellow box.

| Gadget | What it does | Grown-up needed? |
|---|---|---|
| Invisible Ink | Lemon juice writing that shows up when you warm the paper | Yes, to heat the paper |
| Periscope | Two milk cartons and two mirrors for seeing over the couch | Yes, to cut the cardboard |
| Decoder Wheel | Two paper plates that turn messages into code | No |
| Fingerprint Kit | Cocoa powder and tape for lifting prints off a glass | No |
| Door Alarm | A bottle of coins that rattles when someone opens your door | No |
| Cup Phone | Two paper cups and a long string | No |

The Decoder Wheel page also has a working decoder. Type in a message and a secret number, and it codes or decodes the message the same way the paper wheel does, so you can check your wheel's answers against it.

## Running it on your computer

You'll need [Node.js](https://nodejs.org) installed. Then, from this folder:

```sh
npm install     # once, to download what the site needs
npm run dev     # starts the site at http://localhost:5173
```

The secret pages work locally too, at http://localhost:5173/banana and http://localhost:5173/admin.

## Putting it online

The live site is hosted on [Surge](https://surge.sh), which is free for small sites like this one. To publish a new version:

```sh
npm run build
surge dist fish-shop.surge.sh
```

The `dist` part matters. `npm run build` puts the finished site in the `dist` folder, and that folder is the only thing that should go to Surge. If you run `surge` on the whole project folder instead, the site loads as a blank white page (we found that out the hard way).

The build also copies `index.html` to `200.html`. Surge sends any address it doesn't recognize to `200.html`, which is how `/banana` and `/admin` load instead of showing a "page not found" error.

## Changing things

Most of what you'd want to change sits in a list near the top of a file, with a comment explaining it.

| To change... | Edit... |
|---|---|
| The menu and prices | the `menu` list in `src/Shop.vue` |
| The agent code names | `AGENTS` and `DIRECTOR` in `src/Agency.vue` |
| The passwords | the comment above `PASSWORD_HASH` in `src/Agency.vue`, which has the steps |
| The Security Log messages | the `EVENTS` list in `src/Agency.vue` |
| The shop status for each threat level | `frontStatus` in `src/Agency.vue` |
| The gadgets | the `GEAR` list in `src/GearLab.vue` |
| The secret menu | the `SECRET_MENU` list in `src/CommandCenter.vue` |
| The banana hint on `/admin` | `ADMIN_HINT` in `src/main.js` |
| The Console greetings and `hint()` hints | `src/clues.js` |
| The top-secret file | `public/top-secret.txt` (update it if you change a name or password) |
| The "Forgot your password?" hints | `FORGOT_HINTS` in `src/Agency.vue` |
| The address of the secret page | `SECRET_PATH` in `src/main.js` |

## How the files fit together

```
index.html             The page shell that loads everything else
public/logo.svg        The shop sign (a placeholder for now)
src/main.js            Picks which page to show based on the address
src/Shop.vue           The homepage and menu
src/Login.vue          The sign-in form (used by both /admin and /banana)
src/Agency.vue         The agency dashboard, agents, passwords and Security Log
src/GearLab.vue        The Gadget Lab and the decoder
src/CommandCenter.vue  The Director's Command tab and secret menu
src/clues.js           The Console greetings and hint() hints
public/robots.txt      One more clue, for search engines and snoops
public/top-secret.txt  The top-secret file with the names and agent password
```

The site is built with [Vue](https://vuejs.org) and [Vite](https://vite.dev). It doesn't use a router or a database, since three pages didn't call for either.

## About the "security"

None of this is actually secure, and it isn't meant to be. The password check runs in the browser, the passwords sit in a code comment, and anyone who reads the page's source code can get past the sign-in. That's fine for a spy agency run out of a pretend fish shop. Please don't copy this approach for anything with real secrets.
