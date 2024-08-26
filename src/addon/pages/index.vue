<template>
  <div class="container">
    <div
      v-if="state !== 'finished'"
      class="content"
      :style="
        state == 'to_upload'
          ? 'margin: 0 auto !important; padding: 0px !important;  '
          : ' '
      "
    >
      <div class="flex flex-col justify-center items-center">
        <img
          src="/logo.png"
          alt="Konvey Logo"
          class="mx-auto mt-2 mb-2"
        />

        <h2
          class="text-center font-bold"
          style="font-size: large"
        >
          {{ getState(state)?.heading }}
        </h2>
      </div>
      <!-- Video Display -->

      <div class="screen">
        <CameraRecorder
          :key="show_camera"
          :preload="preload"
          :video_setting="video_setting"
          :video_url="form.videoUrl"
          :start="start"
          :stop="stop"
          :preview="preview"
          @started="state = 'started'"
          @stopped="start = false"
          @video_url="(url) => (form.videoUrl = url)"
          @blob="(blob) => (form.videoBlob = blob)"
        />
      </div>

      <div
        v-if="state == 'to_upload'"
        class="flex flex-col mt-2 gap-2"
      >
        <div class="mx-auto input_field">
          <label class="label">
            Recording Title
            <i>(This can be changed later)</i>
          </label>
          <input
            id=""
            v-model="form.title"
            placeholder="Title"
            class="bg-gray-50"
          />
        </div>

        <div
          class="mx-auto input_field"
          style="margin-top: -10px"
        >
          <label class="label">
            Note
            <i>(This can be changed later)</i>
          </label>
          <input
            id=""
            v-model="form.note"
            placeholder="Note"
            class="bg-gray-50"
          />
        </div>
      </div>

      <div
        v-else-if="state == 'uploading'"
        class="block mt-9 mx-auto"
        style="width: 75%"
      >
        <span class="">Uploading ({{ progressWidth }}%)</span>
        <div class="meter">
          <span :style="'width:' + progressWidth + '%'">
            <span class="progress"></span>
          </span>
        </div>
      </div>

      <div
        v-if="state != 'uploading'"
        class="flex sm:flex-row justify-center flex-col items-center"
        :class="state != 'to_upload' ? 'mt-6 pt-4' : ''"
      >
        <div>
          <button
            type="button"
            class="button"
            :class="cancel_state"
            :disabled="state == 'started'"
            @click="getAction('cancel')"
          >
            {{ getState(state)?.cancel }}
          </button>
        </div>
        <div>
          <button
            ref="uploadButton"
            type="button"
            class="button"
            :class="submit_state"
            @click="getAction('submit')"
          >
            <span
              class="mx-1"
              :class="getState(state)?.icon"
            ></span>
            <span :class="state == 'started' ? 'blinking' : ''">
              {{ getState(state)?.button }}
            </span>
          </button>
          <!-- <button @click="handleDownload">D</button> -->
        </div>
      </div>
    </div>

    <div
      v-else
      class="content"
    >
      <UploadSuccess
        :file="success_response"
        @done="cancelRecording"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores/app.store'
import { myToast } from '@/utils/alerts'
import CameraRecorder from './CameraRecorder.vue'
import UploadSuccess from './UploadSuccess.vue'
const show_screen = ref(false)
const show_camera = ref(0)
const start = ref(false)
const stop = ref(false)
const video_setting = ref({})
const preview = ref(false)
const startScreen = ref(false)
const progressWidth = ref(0)
const uploadButton = ref(null)
const success_response = ref(null)
const state = ref('not_started')
const preload = ref(false)
const form = reactive({
  title: '',
  note: '',
  videoUrl: '',
  videoBlob: undefined as Blob | undefined,
  previewUrl: '',
})

const process = async () => {
  const xhr = new XMLHttpRequest()
  // When the upload starts, we display the progress bar
  xhr.upload.addEventListener('loadstart', (event) => {
    state.value = 'uploading'
    progressWidth.value = 0
    uploadButton.value.disabled = true
  })

  // Each time a progress event is received, we update the bar
  xhr.upload.addEventListener('progress', (event) => {
    progressWidth.value = ((event.loaded / event.total) * 100).toFixed(2)
  })

  // When the upload is finished, we hide the progress bar.
  xhr.upload.addEventListener('loadend', (event) => {
    if (event.loaded !== 0) {
      progressWidth.value = 100
      myToast('Uploading Completed')
    }
  })

  xhr.onreadystatechange = () => {
    if (xhr.readyState === 4) {
      chrome.storage.local.set({ konvey_videoUrl: '' })
      state.value = 'finished'

      getResponse(xhr.response)
    }
  }

  function errorAction(event) {
    myToast('Uploading Failed, please retry')
    state.value = 'stopped'
    // console.log(event)
  }
  xhr.upload.addEventListener('error', errorAction)
  xhr.upload.addEventListener('abort', errorAction)
  xhr.upload.addEventListener('timeout', errorAction)

  // Build the payload
  let user = await chrome.storage.local.get(['konvey_user'])
  user = user.konvey_user
  // Create FormData object to send the blob as a file
  const formData = await new FormData()
  formData.append('email', user.email)
  formData.append('record_title', form.title)
  formData.append('message', form.note)
  formData.append('user_id', user.account_id)
  formData.append('name', user.name ? user.name : 'konvey')

  if (form.videoBlob) {
    // console.log('BLOB')
    formData.append('file', form.videoBlob)
  }

  const url = 'https://api.konvey.app/api/recordings/upload-video'
  //const url = 'http://127.0.0.1:8000/api/upload'
  //console.log(formData)

  // Send the FormData object as the body of the request

  xhr.open('POST', url, true)
  xhr.setRequestHeader('Authorization', 'Bearer ' + user.token)
  xhr.setRequestHeader('Accept', 'application/json')
  //xhr.setRequestHeader('Content-Type', 'multipart/form-data; boundary=----WebKitFormBoundaryqTqJA0Vbbd2QoFgh')
  xhr.withCredentials = true
  const response = xhr.send(formData)

  // console.log('upload_responmse', xhr.response)
}

const project_type = computed(() => useAppStore().captureSetting.type)

const startRecording = () => {
  
  preview.value = false
  preload.value = false
  stop.value = false
  start.value = true
  // show_camera.value++

  state.value = 'started'
}

const stopRecording = () => {
  stop.value = true
  start.value = false
  preload.value = false
  preview.value = true
  state.value = 'stopped'
}

function cancelRecording() {
  stopRecording()
  state.value = 'not_started'
  preview.value = false
  stop.value = false
  form.title = ''
  form.note = ''
  preload.value = true
  // useAppStore().captureSetting.type = 'camera'
  chrome.storage.local.set({ konvey_videoUrl: '' })
  show_camera.value++
  
}

const redoRecording = async () => {
  //cancelRecording()
  stopRecording()
  state.value = 'not_started'
  preview.value = false
  stop.value = false
  show_camera.value++
  setTimeout(async () => {
    if (project_type.value == 'camera') {
      startRecording()
    } else {
      chrome.runtime.sendMessage({
        type: 'start_recording',
        target: 'background',
        data: useAppStore().captureSetting,
      })
    }
  }, 2000)
}

const downloadBlob = (blobUrl, fileName) => {
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

const handleDownload = () => {
  downloadBlob(form.videoUrl, 'konvey.mp4');
};

const togglePreview = () => {
  stopRecording()
}

function getResponse(result: string) {
  const a = JSON.parse(result)
  success_response.value = a.data
  //show_response.value = true
}

const getState = (s: string) => {
  let values = [
    {
      name: 'not_started',
      cancel: 'Cancel',
      button: 'Start Recording',
      icon: 'mdi mdi-video',
      heading: 'Camera Recording',
    },
    {
      name: 'started',
      cancel: 'Cancel',
      button: 'Stop Recording',
      icon: 'mdi mdi-pause-circle-outline blinking',
      heading: 'Recording...',
    },

    {
      name: 'stopped',
      button: 'Proceed to Final Step',
      cancel: 'Redo',
      icon: 'mdi mdi-redo-variant',
      heading: "Here's your recording",
    },

    {
      name: 'to_upload',
      button: 'Upload',
      cancel: 'Cancel',
      icon: 'mdi mdi-video',
      heading: "Here's your recording",
    },
    {
      name: 'uploading',
      button: 'Stop',
      cancel: 'Cancel',
      icon: 'mdi mdi-video',
      heading: 'Uploading',
    },

    {
      name: 'finished',
      cancel: 'Cancel',
      button: 'Start Recording',
      icon: 'mdi mdi-video',
      heading: 'Uploading Completed',
    },
  ]

  return values.find((el) => el.name == s)
}

const cancel_state = computed(() => {
  return 'bg-gray-500 hover:bg-gray-400'
})

const submit_state = computed(() => {
  switch (state.value) {
    case 'not_started':
      return 'bg-blue-500 bg-blue-650'

    case 'started':
      return 'bg-red-600 hover:bg-red-700'

    case 'stopped':
      return 'bg-blue-500 hover:bg-blue-700'

    case 'to_upload':
      return 'bg-blue-500 hover:bg-blue-700'

    case 'finished':
      return 'bg-blue-500 hover:bg-blue-700'

    default:
      return 'bg-blue-500 hover:bg-blue-700'
  }
})

const getAction = (type: string) => {
  if (type == 'cancel' && state.value == 'stopped') return redoRecording()
  else if (type == 'cancel') return cancelRecording()
  else if (type == 'submit' && state.value == 'to_upload') return process()
  else if (type == 'submit' && state.value == 'not_started')
    return startRecording()
  else if (type == 'submit' && state.value == 'started') return stopRecording()
  else if (type == 'submit' && state.value == 'stopped')
    return (state.value = 'to_upload')
  else if (type == 'submit' && state.value == 'finished') return redoRecording()
}

onMounted(async () => {
  let blobUrl = await chrome.storage.local.get(['konvey_videoUrl'])
  video_setting.value = await useAppStore().captureSetting

  if (blobUrl.konvey_videoUrl) {
    let a = await fetch(blobUrl.konvey_videoUrl.url)
    let blob = await a.blob()
    form.videoBlob = blob
    form.videoUrl = blobUrl.konvey_videoUrl.url
    togglePreview()
  } else {
    preload.value = true
  }
  show_camera.value++
})
</script>

<style scoped>
.container {
  margin: 0 auto;
}

img {
  width: 150px;
}

.my-flex-row {
  display: flex;
  flex-flow: row;
}

.input_field {
  width: 80%;
  padding: 5px 10px;
}

.input_field input {
  width: 100%;
  margin-bottom: 5px;
  line-height: 12px;
  border: 1px solid #ddd;
  border-radius: 15px;
}

.button {
  width: 200px;
  padding: 10px;
  border: none;
  border-radius: 20px;
  font-weight: 600;
  margin: 20px 5px;
  color: #fff;
}

.text-h3 {
  font-size: medium;
}

.label {
  display: block;
  font-weight: 500;
}

.screen {
  width: 70%;
  height: 270px;
  position: relative;
  z-index: 1;
  background-color: rgb(0, 0, 0);
  margin: 20px auto;
  display: flex;
  flex-flow: column nowrap;
  align-items: center;
  justify-content: center;
  border-radius: 5px;
}

.content {
  width: 50%;
  margin: 30px auto !important;
  padding: 20px 5px !important;
  background-color: #fff;
  border-radius: 15px;
  min-height: 80dvh;
}

.blinking {
  animation: opacity 2s ease-in-out infinite alternate;
  opacity: 1;
}

@keyframes opacity {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}

@media screen and (max-width: 950px) {
  .content {
    width: 80%;
  }

  .screen {
    width: 80% !important;
    height: 250px;
  }
}

.meter {
  height: 7px;
  position: relative;
  background: #f3efe6;
  overflow: hidden;
  display: block;
}

.meter span {
  display: block;
  height: 100%;
}

.progress {
  background-color: rgb(4, 53, 212);
  animation: progressBar 3s ease-in-out;
  animation-fill-mode: both;
}

@keyframes progressBar {
  0% {
    width: 0;
  }
  100% {
    width: 100%;
  }
}
</style>
