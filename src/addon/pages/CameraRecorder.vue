<template>
  <div class="vid-container">
    <video
      ref="element"
      class="video-js video vjs-theme-city vjs-default-skin"
      height="auto"
      width="auto"
      preload="metadata"
    ></video>
    <VideoPlayer
      v-if="isPreview"
      :src="previewUrl"
    />
  </div>
</template>

<script lang="ts" setup>
import videojs from 'video.js'
import 'video.js/dist/video-js.css'
import '@videojs/themes/dist/city/index.css'
import VideoPlayer from './VideoPlayer.vue'
const emits = defineEmits(['blob', 'video_url', 'started', 'stopped'])
const props = defineProps([
  'start',
  'stop',
  'pause',
  'video_setting',
  'video_url',
  'preview',
  'preload',
])
const camera = ref(true)
const isPreview = ref(false)
const videoBlob = ref(null)
//const previewUrl = ref('https://vjs.zencdn.net/v/oceans.mp4')
const previewUrl = ref(null)
let mediaRecorder: MediaRecorder
let cameraStream: MediaStream
let preloadMedia: MediaStream

let element = ref('')

const autoplay = ref(true)
const muted = ref(true)

let setting = {
  video: {
    height: { min: 360, ideal: 720, max: 1080 },
    width: { min: 640, ideal: 1280, max: 1920 },
    frameRate: { min: 30, ideal: 60, max: 120 },
  },
  audio: !props.video_setting.audio
    ? false
    : {
        echoCancellation: true,
        noiseSuppression: true,
        sampleRate: 44100,
      },
}

const startCapture = async () => {
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia(setting)
    var vid = startPlayer(element.value, false)
    vid.srcObject = cameraStream

    mediaRecorder = new MediaRecorder(cameraStream)
    const chunks: any[] = []

    mediaRecorder.ondataavailable = (event) => {
      chunks.push(event.data)
    }
    emits('started', true)
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, {
        type: 'video/mp4; codec/av9',
      })

      const url = URL.createObjectURL(blob)
      emits('stopped', true)
      emits('blob', blob)
      emits('video_url', url)
      videoBlob.value = blob
      previewUrl.value = url
      isPreview.value = true // added here so the system would need to pull it from the parent
    }

    mediaRecorder.start()
  } catch (error) {
    console.error('Error starting capture:', error)
  }
}

const stopCapture = () => {
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop())
  }
  if (preloadMedia) {
    preloadMedia.getTracks().forEach((track) => track.stop())
  }
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop()
  }
  startPlayer(element.value, false, true)
}

function startPlayer(
  element: string,
  controls: boolean,
  stop: boolean = false
) {
  const player = videojs(element, {
    controls: controls,
    autoplay: autoplay.value,
    muted: muted.value,
  })

  if (stop) {
    player.dispose()
    return
  }

  return player.tech().el()
}

onMounted(async () => {
  if (props.preload) {
    const vid = startPlayer(element.value, false)
    preloadMedia = await navigator.mediaDevices.getUserMedia(setting)
    vid.srcObject = preloadMedia
  }

  if (props.start) {
    startCapture()
  }

  if (props.stop) {
    stopCapture()
    //player.muted = false
  }

  if (props.preview) {
    document.querySelector('video')?.remove()
    previewUrl.value = props.video_url
    camera.value = false
    isPreview.value = true
  }
})

watch(
  () => props.start,
  (start) => {
    if (start) {
      startCapture()
    }
  }
)

watch(
  () => props.stop,
  (stop) => {
    if (stop) {
      stopCapture()
    }
  }
)

watch(
  () => props.preload,
  (pre) => {
    console.log('preload.....', pre)
    if (!pre) {
      console.log('preload.....', stop)
      preloadMedia.getTracks().forEach((track) => track.stop())
    }
  }
)

watch(
  () => props.preview,
  (preview) => {
    if (preview && props.video_url) {
      previewUrl.value = props.video_url
      camera.value = false
      isPreview.value = true
    } else {
      isPreview.value = false
      previewUrl.value = null
    }
  }
)
</script>

<style scoped>
.icon-group {
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #000;
  opacity: 0.6;
  padding: 10px;
  border: 1px solid #fff;
}

.icon {
  color: #fff;
  font-size: large;
}
.vid-container {
  display: block;
  position: relative;
  top: 0;
  width: 100%;
  height: 100%;
}

.vid-container .video {
  width: 100%;
  height: 100%;
  /* border-radius: 5px; */
  object-fit: cover; /* Resize video to fit element */
}
</style>
