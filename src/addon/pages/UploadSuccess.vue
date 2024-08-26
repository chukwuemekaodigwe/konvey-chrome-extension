<template>
<div class="flex flex-col items-center gap-7">
    <img src="/logo.png" alt="" srcset="" width="200px">
    <h3 style="font-size: 1.2rem; text-align: center;">Thanks, uploaded successfully! </h3>
    <span class="mdi mdi-check-circle text-success" style="font-size: 3rem;"></span>
    <div class="flex flex-wrap justify-center">
        <button class="button" @click="copyLink">
            <span class="mdi mdi-link-variant"></span>
            &nbsp; Copy Link
        </button>

        <button class="button" @click="toDashboard">
            <span class="mdi mdi-arrow-left-thin"></span>
            &nbsp; Dashboard
        </button>

        <button class="button" @click="redo">
            <span class="mdi mdi-arrow-left-top"></span>
            &nbsp; Record Again
        </button>


    </div>
</div>


</template>

<script setup lang="ts">
import { myToast } from '@/utils/alerts';
const emits = defineEmits(['done'])
const props = defineProps({
    file: {
        type: Object,
        required: true
    }
})
function get_link(r) {
  return `http://dashboard.konvey.app/share/${r.id}`
}

function toDashboard(){
    return chrome.tabs.create({'url': 'https://dashboard.konvey.app'});
}

function redo(){
    emits('done', true)
}

function copyLink(){
   // console.log(props.file)
navigator.clipboard.writeText(get_link(props.file));
myToast('Copied successfully')

}
</script>

<style scoped>

.button {
  width: 170px;
  padding: 5px;
  border: 0.4px solid #222;
  border-radius: 20px;
  font-weight: 600;
  margin: 20px 20px;
  color: rgb(37, 29, 29);
  font-size: 1rem;
  transition: all 0.3s ease;
}

.button:hover{
    background-color: lightblue;
}
.mdi{
    font-size: 1.3rem;
}

</style>