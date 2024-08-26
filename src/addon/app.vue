<script setup lang="ts"></script>

<template>
  
<div class="popup-wrapper">
  <RouterView></RouterView>
</div>
  
</template>
<script setup>
import('@/content-script/index.js')
const wrapper = ref(null)

</script>
<style scoped></style>
