<template>
  <div class="m-5 h-screen">
    <div
      class="bg-white rounded-lg p-5 items-center justify-center shadow-sm container"
    >
      <img
        src="/logo.png"
        alt="Konvey Logo"
        class="mx-auto mb-2"
      />
      <h2 class="text-lg text-center font-bold mb-2">
        {{
          !started
            ? 'Start Recording'
            : recording
              ? 'Recording...'
              : "Here's your recording"
        }}
      </h2>
      <div class="screen">
        <WebCam
          v-if="show_camera"
          :video_properties="video_setting"
          :video-url="form.bloburl"
          @started_recording="started = true"
          @stopped_recording="recording = false"
          @url="(url) => (form.bloburl = url)"
          @blob="(blob) => (form.videoBlob = blob)"
        />
        <video
          v-else
          placeholder="No video settings found"
        ></video>
      </div>
      <div class="flex flex-row justify-between mt-2 gap-2">
        <div
          style="width: 100%; flex: 1"
          class="mx-auto"
        >
          <label class="label">
            Recording Title
            <i>(This can be changed later)</i>
          </label>
          <input
            id=""
            v-model="form.title"
            placeholder="Title"
            class="input-field bg-gray-50"
          />
        </div>

        <div
          style="width: 100%; flex: 1"
          class="mx-auto"
        >
          <label class="label">
            Note
            <i>(This can be changed later)</i>
          </label>
          <input
            id=""
            v-model="form.note"
            placeholder="Note"
            class="input-field bg-gray-50"
          />
        </div>
      </div>
      <div class="my-flex-row w-80 mx-auto">
        <button
          type="button"
          class="bg-gray-400 text-white mt-2 px-4 py-2 rounded hover:bg-gray-700"
          @click=""
        >
          Cancel
        </button>

        <button
          type="button"
          :disabled="!form.title || !form.note || !form.bloburl"
          :class="{
            'bg-gray-400 hover:bg-gray-700 cursor-not-allowed':
              !form.title || !form.note || !form.bloburl,
          }"
          class="bg-blue-500 text-white mt-2 px-4 mx-3 py-2 rounded hover:bg-blue-700"
          @click="uploadVideo"
        >
          Upload
        </button>
      </div>
    </div>
    <div></div>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores/app.store';
import WebCam from './webcam.vue';
import ScreenRecorder from '@/content-script/addon/pages/ScreenRecorder.vue';

const video = computed(() =>
  useAppStore().captureSetting.type == 'camera' ? true : false
)
const { captureSetting } = useAppStore()

const form = reactive({
  title: '',
  note: '',
  bloburl: '',
  videoBlob: '',
})

const show_camera = ref(false)
const video_setting = ref({})
const recording = ref(false)
const started = ref(false)

const getSettings = (properties: any) => {
  const setting = {
    video: {
      height: properties.height,
      width: properties.width,
    },
    audio: properties.audio
      ? {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        }
      : false,
  }
  return setting
}


onMounted(async () => {
  let blobUrl = await chrome.storage.local.get(['konvey_videoUrl'])

  if (video.value) {
    video_setting.value = getSettings(captureSetting)
    console.log(video.value)
    show_camera.value = true
  } else if (blobUrl.konvey_videoUrl.url) {
    form.bloburl = blobUrl.konvey_videoUrl.url
    form.videoBlob = await (await fetch(form.bloburl)).blob
    //form.videoFile = new File([form.videoBlob], 'video.webm', { type: 'video/webm' })

    show_camera.value = true
  }
})
</script>

<style scoped>
.container {
  width: 700px;
}

img {
  width: 150px;
}

.my-flex-row {
  display: flex;
  flex-flow: row;
}

.input-field {
  width: 100%;
  padding: 5px 10px;
  margin-bottom: 10px;
  border: 1px solid #ddd;
  border-radius: 5px;
}

button {
  width: 60%;
  padding: 10px;
  border: none;
  border-radius: 20px;
  font-weight: 600;
}

.text-h3 {
  font-size: medium;
}
.label {
  display: block;
  font-weight: 500;
}

.screen {
}
</style>
