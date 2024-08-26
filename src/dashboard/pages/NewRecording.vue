<template>
  <div class="content-wrapper">
    <h3 class="text-h3">Start your recording</h3>

    <div>
      <div
        class="flex flex-row justify-space-around text-gray-800 items-center cursor-pointer"
      >
        <ToggleButton
          :value="use_screen"
          @input="
            (use_screen = !use_screen), (use_camera = false), (use_both = false)
          "
        />
        <span
          class="mx-3 font-bold label"
          @click="
            (use_screen = !use_screen), (use_camera = false), (use_both = false)
          "
        >
          Screen
        </span>
      </div>

      <div
        class="flex flex-row justify-space-around text-gray-800 items-center cursor-pointer"
      >
        <ToggleButton
          :value="use_camera"
          @input="
            (use_camera = !use_camera), (use_both = false), (use_screen = false)
          "
        />
        <span
          class="mx-3 font-bold label"
          @click="
            (use_camera = !use_camera), (use_both = false), (use_screen = false)
          "
        >
          Camera
        </span>
      </div>

      <div
        class="flex flex-row justify-space-around text-gray-800 items-center cursor-pointer"
      >
        <ToggleButton
          :value="use_both"
          @input="
            (use_both = !use_both), (use_camera = false), (use_screen = false)
          "
        />
        <span
          class="mx-3 font-bold label"
          @click="
            (use_both = !use_both), (use_camera = false), (use_screen = false)
          "
        >
          Screen & Camera
        </span>
      </div>
    </div>
    <div class="mic">
      <select
        v-model="quality"
        class="input-field"
      >
        <option
          v-for="(q, i) in qualities"
          :key="i"
          :value="q.type"
        >
          {{ q.value }}
        </option>
      </select>
    </div>

    <div
      class="input-field mic cursor-pointer"
      @click="use_mic = !use_mic"
    >
      <span>
        <span class="mdi mdi-microphone icon"></span>
        Use Default Mic
      </span>
      <span>
        <span
          v-if="use_mic"
          class="bg-blue-600 switch"
        >
          On
        </span>
        <span
          v-else
          class="bg-gray-600 switch"
        >
          Off
        </span>
      </span>
    </div>

    <div>
      <button
        type="button"
        style="border-radius: 30px; width: 250px"
        class="bg-blue-500 text-white mt-2 py-3 hover:bg-blue-700"
        @click="start_recording"
      >
        Start Recording
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getWidthAndHeight } from '@/composables/MediaTools';
import { useAppStore } from '@/stores/app.store';

const use_screen = ref(true)
const use_camera = ref(false)
const use_both = ref(false)
const use_mic = ref(true)
const quality = ref('fsd')

const qualities = reactive([
  {
    type: 'sd',
    value: '(Standard Definition) 360p',
  },
  {
    type: 'fsd',
    value: '(Full Standard Definition) 480p',
  },
  {
    type: 'hd',
    value: '(High Definition) 360p',
  },
  {
    type: 'fhd',
    value: '(Full High Definition) 720p',
  },
  {
    type: '2k',
    value: '2k Video (Quad HD)',
  },
  {
    type: '4k',
    value: '4k Video or Ultra HD (UHD)',
  },
])

const start_recording = async () => {
  const properties = {
    audio: use_mic.value,
    type: use_both.value ? 'both' : use_camera.value ? 'camera' : 'screen',
    quality: quality.value,
    height: getWidthAndHeight(quality.value)?.height as number,
    width: getWidthAndHeight(quality.value)?.width as number,
  }

  if (properties.type == 'camera') {
    useAppStore().captureSetting = properties
    await chrome.storage.local.set({ konvey_videoUrl: '' })

    if (window.location.origin.includes('chrome')) {
      return chrome.tabs.update({ url: '/src/addon/index.html' })
    } else {
      return chrome.tabs.create({ url: '/src/addon/index.html' })
    }
  } else {
    // if (properties.type == 'both' && window.location.origin.includes('chrome-extension://')) {
    //  await chrome.tabs.update({ url: 'https://konvey.app' })
    // }

    useAppStore().captureSetting = properties
    chrome.runtime.sendMessage({
      type: 'start_recording',
      target: 'background',
      data: properties,
    })
  }
}
</script>

<style scoped>
.content-wrapper {
  display: flex;
  flex-flow: column nowrap;
  justify-content: center;
  align-items: center;
  padding: 15px 20px;
  gap: 10px;
  min-height: 400px;
}

.text-h3 {
  font-size: large;
  color: rgb(24, 24, 24);
  font-weight: 700;
  text-transform: capitalize;
}

.mic select {
  font-size: small !important;
}
.input-field {
  width: 100%;
  padding: 10px;
  margin-bottom: 10px;
  border: 1px solid #ddd;
  border-radius: 10px;
  line-height: 15px;
  background-color: #eee;
  color: rgb(5, 4, 4);
}

.input-field option {
  padding: 12px 2px;
  line-height: 15px;
  font-size: small;
  background-color: #fff;
  color: black;
}
.switch {
  padding: 3px;
  font-size: smaller;
  border-radius: 3px;
  color: #fff;
}

.mic {
  width: 250px;
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: space-between;
}
.icon {
  font-size: larger;
}
</style>
