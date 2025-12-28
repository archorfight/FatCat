<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useDatabaseStore } from '@/stores/database'

const dbStore = useDatabaseStore()

onMounted(() => {
  dbStore.initDatabase()
})
</script>

<style lang="scss">
#app {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
</style>
