<template>
  <div class="offscreen"></div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores/app.store.ts'
import { myToast } from '@/utils/alerts'
//import * as db from '@/utils/db'
const props = defineProps(['start', 'stop', 'pause', 'video_setting'])
const emits = defineEmits(['blob', 'video_url', 'started', 'stopped'])
const screenStreamUrl = ref('')
const cameraStreamUrl = ref('')
const screenStream = ref(null)
const cameraStream = ref(null)
const recording = ref(false)
const cameraPreview = ref(null)
const started = ref(true)
let screenRecorder
let combinedStream
let microphoneStream

const startCapture = async () => {
  try {
    screenStream.value = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: !props.video_setting.audio ? false : {
    echoCancellation: true,
    noiseSuppression: true,
    sampleRate: 44100,
  },
    })

    // if (useAppStore().captureSetting.type == 'both') {
    //   console.log(screenStream.value.getVideoTracks()[0].getSettings.displaySurface)
    //   if (
    //     screenStream.value.getVideoTracks()[0].getSettings.displaySurface !==
    //     'monitor'
    //   ) {
    //     myToast(
    //       'You need to share your whole screen to use both camera and screen capture'
    //     )
    //     throw 'Selection of entire screen, mandatory'
    //     emits('stopped', true)
    //     return
    //   }
    // }

    microphoneStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
      },
    })

    const mixedContext = new AudioContext()
    const mixedDest = mixedContext.createMediaStreamDestination()

    mixedContext.createMediaStreamSource(microphoneStream).connect(mixedDest)
    // mixedContext.createMediaStreamSource(screenStream.value).connect(mixedDest)

    combinedStream = new MediaStream([
      screenStream.value.getVideoTracks()[0],
      mixedDest.stream.getTracks()[0],
    ])

    screenRecorder = new MediaRecorder(combinedStream, {
      mimeType: 'video/webm',
    })

    // screenRecorder = new MediaRecorder(screenStream.value)
    screenRecorder.onstart = () => {
      emits('started')
    }

    const screenChunks = []

    screenRecorder.ondataavailable = (event) => {
      screenChunks.push(event.data)
    }

    screenRecorder.onstop = () => {
      const screenBlob = new Blob(screenChunks, { type: 'video/webm' })
      screenStreamUrl.value = URL.createObjectURL(screenBlob)
      emits('blob', screenBlob)
      emits('video_url', screenStreamUrl.value)
      emits('stopped', true)
      // console.log('stopping')
    }

    screenRecorder.start()
  } catch (error) {
    console.error('Error starting capture:', error)
  }
}

const stopCapture = async () => {
  if (screenRecorder && screenRecorder.state === 'recording') {
    screenRecorder.stop()
  }

  if (screenStream.value) {
    screenStream.value.getTracks().forEach((track) => track.stop())
  }

  if (microphoneStream) {
    microphoneStream.getTracks().forEach((track) => track.stop())
  }

  if (combinedStream) {
    combinedStream.getTracks().forEach((track) => track.stop())
  }

  if (cameraStream.value) {
    cameraStream.value.getTracks().forEach((track) => track.stop())
  }

  if (window.documentPictureInPicture.window) {
    window.documentPictureInPicture.window.close()
  }

  //screenStreamUrl.value = ''
}

onMounted(() => {
  if (props.start) {
    startCapture()
  } else {
    //  console.log('STOPPEDDDD')
    stopCapture()
  }
})

watch(
  () => props.start,
  (newValue) => {
    if (newValue) {
      startCapture()
    } else {
      stopCapture()
    }
  }
)
</script>

<style scoped>
.offscreen {
  display: flex;
  flex-flow: row nowrap;
  align-items: flex-end;
  justify-content: space-between;
  position: relative;
}
</style>
