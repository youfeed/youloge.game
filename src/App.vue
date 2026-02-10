<script setup>
import { onMounted, onBeforeUnmount, ref, useTemplateRef } from 'vue'
import game from './game/index.js'
import { IntroScene } from './game/scenes/IntroScene.js'

const gameContainer = useTemplateRef('gameContainer')

onMounted(async () => {
  await game.init(gameContainer.value, {
    background: '#1a1a2e'
  })
  game.switchScene(IntroScene)
})

onBeforeUnmount(() => {
  game.destroy()
})
</script>

<template>
  <div id="app">
    <div ref="gameContainer" class="game-container"></div>
  </div>
</template>

<style scoped>
#app {
  width: 100vw;
  height: 100vh;
  background: #1a1a2e;
  margin: 0;
  padding: 0;
}

.game-container {
  width: 100%;
  height: 100%;
}
</style>
