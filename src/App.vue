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
  heading.value?.focus()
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
  showAnswer.value = false
  card.value = { ...question, options: shuffle(question.options) }
  if (!played.value.includes(question.number)) played.value = [...played.value, question.number]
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
      <button class="link" @click="toCategories">← Thema's</button>
      <header>
        <h1 ref="heading" tabindex="-1">{{ category.name }}</h1>
        <p>{{ allPlayed ? 'Alle kaarten zijn gespeeld.' : 'Welk nummer wordt het?' }}</p>
      </header>
      <ul class="grid numbers">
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
      <article class="card question">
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
        <button class="reveal" @click="showAnswer = !showAnswer">
          {{ showAnswer ? 'Antwoord verbergen' : 'Toon antwoord' }}
        </button>
      </article>
      <nav>
        <button class="action" @click="toCategories">Nieuw thema</button>
        <button class="action quiet" @click="card = null">Zelfde thema</button>
      </nav>
    </section>
  </main>
</template>
