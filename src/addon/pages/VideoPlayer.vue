<template>
  <div class="vid-container">
    <video
      ref="player"
      :src="src"
      class="video-js video vjs-theme-city vjs-default-skin"
      height="480"
      width="auto"
      preload="metadata"
    >
      <p class="vjs-no-js">
        To view this video please enable JavaScript, and consider upgrading to a
        web browser that
        <a
          href="https://videojs.com/html5-video-support/"
          target="_blank"
        >
          supports HTML5 video
        </a>
      </p>
    </video>
  </div>
</template>

<script setup lang="ts">
import videojs from 'video.js'
import 'video.js/dist/video-js.css'
import '@videojs/themes/dist/city/index.css'
const props = defineProps(['src'])
const player = ref(null)
let pla
onMounted(() => {
  if (props) {
    pla = videojs(player.value, {
      muted: false,
      controls: true,
      fill: true,
    })
    pla.currentTime('1')
    console.log(props.src)
  }
})

</script>

<style scoped>
.vid-container {
  position: relative;
  width: 100%;
  height: 100%;
  display: block;
  position: relative;
  top: 0;
}

.vid-container .video {
  width: 100%;
  height: 100%;
  /* border-radius: 5px; */
  object-fit: cover; /* Resize video to fit element */
}
</style>
