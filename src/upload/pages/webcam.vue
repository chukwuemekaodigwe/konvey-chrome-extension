<template>
  <div>
    <div>
      <div
        v-if="!isPreviewing"
        class="stream"
      >
     

        <video
ref="video"
          poster=""
          :autoplay="true"
          :muted="true"
          width="100%"
          height="auto"
          @click="!started ? startCapture() : stopCapture()"
        ></video>

        <div class="icon-group gap-5">
          <button @click="startCapture">
            <span
              v-if="!started"
              class="mdi mdi-play text-white mx-2 icon"
            >
              Start
            </span>
            <span
              v-else
              class="mdi mdi-radiobox-marked mx-2 icon"
            >
              Recording...
            </span>
          </button>
          <!-- <button @click="toggleRecording" v-if="started">
            <span
              v-if="!recordingPaused"
              class="mdi mdi-pause mx-2 icon"
            >
              Pause
            </span>
            <span
              v-else
              class="mdi mdi-play mx-2 icon"
            >
              Resume
            </span>
          </button> -->

          <button @click="stopCapture">
            <span class="mdi mdi-stop mx-2 icon">Stop</span>
          </button>
        </div>
      </div>
      <div
        v-else
        class="my-3"
      >
        <video
          ref="preview"
          :src="previewUrl"
          controls
          autoplay
          class="preview"
        ></video>
        <!-- <div class="icon-group">
          <button @click="toggleRecording">
            <span class="mdi  mdi-flip-h mdi-redo-variant mx-2 icon">Redo Video</span>
          </button>
        </div> -->
      </div>
    </div>
  </div>
</template>

<script lang="ts">
export default {
  name: 'CameraCapture',
  props: {
    videoUrl: {
      default: '',
    },
    video_properties: {
      default: {},
      type: Object,
    },
  },
  emits: ['blob', 'url', 'stopped_recording', 'started_recording'],

  setup(props, context) {
    const isPreviewing = ref(false)
    const videoBlob = ref(null)
    const previewUrl = ref('')
    let mediaRecorder
    let cameraStream
    let recordingPaused = ref(false)
    const started = ref(false)
    let setting = {
      video: {
        height: { min: 360, ideal: 720, max: 1080 },
        width: { min: 640, ideal: 1280, max: 1920 },
        frameRate: { min: 30, ideal: 60, max: 120 },
      },

      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        sampleRate: 44100,
      },
    }

    const startCapture = async () => {
      try {
        cameraStream = await navigator.mediaDevices.getUserMedia(setting)
        started.value = true
        context.emit('started_recording', true)
        const videoElement = document.querySelector('video')
        videoElement.srcObject = cameraStream
        mediaRecorder = new MediaRecorder(cameraStream)
        const chunks = []
     
        mediaRecorder.ondataavailable = (event) => {
          chunks.push(event.data)
        }
        
        mediaRecorder.onstop = () => {
          let type = MediaRecorder.isTypeSupported('video/mp4')
            ? 'video/mp4'
            : 'video/webm'

          const blob = new Blob(chunks, {
            type: 'video/mp4',
          })

          const url = URL.createObjectURL(blob)

          videoBlob.value = blob
          previewUrl.value = url

          isPreviewing.value = true
          started.value = false
          context.emit('stopped_recording', true)
          context.emit('blob', videoBlob.value)
          context.emit('url', previewUrl.value)
          //console.log(previewUrl.value, videoBlob.value)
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
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop()
      }
      // console.log(previewUrl.value)
    }

    function toggleRecording() {
      isPreviewing.value = false
      //startCapture()
    }
    onMounted(() => {
      if (props.videoUrl) {
        previewUrl.value = props.videoUrl
        isPreviewing.value = true
      }

      if (props.video_properties) {
        // setting = props.video_properties
      }
    })

    return {
      isPreviewing,
      videoBlob,
      previewUrl,
      startCapture,
      toggleRecording,
      stopCapture,
      started,
      recordingPaused,
    }
  },
}
</script>

<style scoped>
.stream {
  background-color: #000;
}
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

.preview{
  height: 400px;
}
</style>
