<template>
  <div
    class="w-12 h-6 flex items-center border border-blue-400 bg-white rounded-full p-1 duration-300 cursor-pointer"
    
    @click="toggle()"
  >
    <div
      class="w-6 h-5 rounded-full shadow-md transform duration-300"
      
      :class="value ? 'translate-x-4 bg-blue-600': 'bg-gray-500'"
    ></div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps(['value'])
const emits = defineEmits(['input'])

function toggle() {
  //console.log(props.value)

emits('input', !props.value)
}
</script>
