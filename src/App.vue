<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { categories } from './questions.js'

const STORAGE_KEY = 'kerstquiz-gespeeld'
const category = ref(null)
const card = ref(null)
const showAnswer = ref(false)
const played = ref(load())
const heading = ref(null)

const total = categories.reduce((sum, c) => sum + c.questions.length, 0)
const allPlayed = computed(() => category.value?.questions.every((q) => played.value.includes(q.number)))

// localStorage kan geblokkeerd zijn (privémodus, iframe); de quiz werkt dan zonder geheugen.
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}
watch(played, (value) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {}
})

watch([category, card], async () => {
  await nextTick()
  window.scrollTo(0, 0)
  document.querySelector('.strip [aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  heading.value?.focus({ preventScroll: true })
})

const left = (c) => c.questions.filter((q) => !played.value.includes(q.number)).length

function shuffle(list) {
  const result = [...list]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function open(question) {
  if (question.number === card.value?.number) return
  showAnswer.value = false
  card.value = { ...question, options: shuffle(question.options) }
}

function openRandom() {
  open(shuffle(category.value.questions.filter((q) => !played.value.includes(q.number)))[0])
}

// Een kaart telt pas als gespeeld zodra het antwoord gezien is.
function toggleAnswer() {
  showAnswer.value = !showAnswer.value
  const { number } = card.value
  if (!played.value.includes(number)) played.value = [...played.value, number]
}

function toCategories() {
  card.value = null
  category.value = null
}

function reset() {
  if (confirm('Alle kaarten weer op de stapel leggen?')) played.value = []
}
</script>

<template>
  <main :style="{ '--c': category?.color }">
    <section v-if="!category">
      <header>
        <h1 ref="heading" tabindex="-1">Kerst&shy;kennis&shy;quiz</h1>
        <p>Laat de speler een thema kiezen.</p>
      </header>
      <ul class="grid themes">
        <li v-for="(c, i) in categories" :key="c.name" :style="{ '--c': c.color, '--i': i }">
          <button class="card theme" @click="category = c">
            <span class="badge" aria-hidden="true">{{ c.letter }}</span>
            <strong>{{ c.name }}</strong>
            <small>{{ left(c) ? `nog ${left(c)}` : 'alles gespeeld' }}</small>
          </button>
        </li>
      </ul>
      <footer v-if="played.length">
        <span>{{ played.length }} van {{ total }} gespeeld</span>
        <button class="link" @click="reset">Opnieuw beginnen</button>
      </footer>
    </section>

    <section v-else-if="!card">
      <div class="bar">
        <button class="home" aria-label="Naar de thema's" @click="toCategories">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2" y="2" width="9" height="9" rx="2.5" fill="#8fc96b" />
            <rect x="13" y="2" width="9" height="9" rx="2.5" fill="#f0845a" />
            <rect x="2" y="13" width="9" height="9" rx="2.5" fill="#f5dd58" />
            <rect x="13" y="13" width="9" height="9" rx="2.5" fill="#83b5e8" />
          </svg>
        </button>
      </div>
      <header>
        <h1 ref="heading" tabindex="-1">{{ category.name }}</h1>
        <p>{{ allPlayed ? 'Alle kaarten zijn gespeeld.' : 'Welk nummer wordt het?' }}</p>
      </header>
      <ul class="grid numbers">
        <li v-if="!allPlayed" :style="{ '--i': 0 }">
          <button class="card number random" aria-label="Willekeurige vraag" @click="openRandom">?</button>
        </li>
        <li v-for="(q, i) in category.questions" :key="q.number" :style="{ '--i': i }">
          <button
            class="card number"
            :class="{ played: played.includes(q.number) }"
            :aria-label="`Vraag ${q.number}${played.includes(q.number) ? ', al gespeeld' : ''}`"
            @click="open(q)"
          >
            {{ q.number }}
          </button>
        </li>
      </ul>
    </section>

    <section v-else class="play">
      <div class="bar">
        <button class="home" aria-label="Naar de thema's" @click="toCategories">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2" y="2" width="9" height="9" rx="2.5" fill="#8fc96b" />
            <rect x="13" y="2" width="9" height="9" rx="2.5" fill="#f0845a" />
            <rect x="2" y="13" width="9" height="9" rx="2.5" fill="#f5dd58" />
            <rect x="13" y="13" width="9" height="9" rx="2.5" fill="#83b5e8" />
          </svg>
        </button>
        <nav class="strip" aria-label="Andere vraag in dit thema">
          <button
            v-for="q in category.questions"
            :key="q.number"
            :class="{ played: played.includes(q.number) }"
            :aria-current="q.number === card.number || null"
            :aria-label="`Vraag ${q.number}${played.includes(q.number) ? ', al gespeeld' : ''}`"
            @click="open(q)"
          >
            {{ q.number }}
          </button>
        </nav>
      </div>
      <article :key="card.number" class="card question">
        <div class="top">
          <span class="badge" aria-hidden="true">{{ category.letter }}</span>
          <span>{{ category.name }}</span>
          <b>{{ card.number }}</b>
        </div>
        <h1 ref="heading" tabindex="-1">{{ card.text }}</h1>
        <ol>
          <li v-for="(option, i) in card.options" :key="option" :class="{ correct: showAnswer && option === card.answer }">
            <b>{{ 'ABCD'[i] }}</b>
            <span>{{ option }}</span>
            <em v-if="showAnswer && option === card.answer">juist</em>
          </li>
        </ol>
        <button class="reveal" @click="toggleAnswer">
          {{ showAnswer ? 'Antwoord verbergen' : 'Toon antwoord' }}
        </button>
        <a v-if="showAnswer" class="source" :href="card.source.url" target="_blank" rel="noopener">
          Controleer op {{ card.source.site }}: {{ card.source.title }}
        </a>
      </article>
    </section>
  </main>
</template>
