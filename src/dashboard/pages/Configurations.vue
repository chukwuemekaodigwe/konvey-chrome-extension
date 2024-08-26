<template>
  <div class="content-wrapper">
    <div class="my-flex-column">
      <span class="label">Recording Preferences</span>
      <div class="flex flex-column gap-7">
        <div class="flex flex-row">
          <label
            id="copy"
            class=""
          >
            <input
              id="copy"
              v-model="copy"
              type="checkbox"
              class=""
            />

            <span class="text-gray-800 mx-2 cursor-pointer">
              Copy link to clipboard
            </span>
          </label>
        </div>
        <div class="flex flex-row">
          <label for="mirror">
            <input
              id="mirror"
              v-model="mirror_camera"
              type="checkbox"
              class=""
            />
            <span class="text-gray-800 mx-2">Mirror Camera</span>
          </label>
        </div>
      </div>
      <div class="flex flex-column mt-2">
        <div class="flex flex-row">
          <label for="preview">
            <input
              id="preview"
              v-model="recording_preview"
              type="checkbox"
              class=""
            />
            <span class="text-gray-800 mx-2">Recording Preview</span>
          </label>
        </div>
      </div>
    </div>
    <div class="my-flex-column">
      <span class="label">Camera Shape</span>
      <div class="flex flex-column gap-7">
        <div class="flex flex-row">
          <label>
            <input
              v-model="shape_square"
              type="checkbox"
              class=""
              @click="mark_shape('square')"
            />
            <span class="text-gray-800 mx-2 cursor-pointer">Square</span>
          </label>
        </div>
        <div class="flex flex-row">
          <label>
            <input
              v-model="shape_s_rounded"
              type="checkbox"
              class=""
              @click="mark_shape('slightly_rounded')"
            />
            <span class="text-gray-800 mx-2 cursor-pointer">
              Slightly Rounded
            </span>
          </label>
        </div>
      </div>
      <div class="flex flex-column mt-2">
        <div class="flex flex-row">
          <label>
            <input
              v-model="shape_rounded"
              type="checkbox"
              class=""
              @click="mark_shape('rounded')"
            />
            <span class="text-gray-800 mx-2 cursor-pointer">Rounded</span>
          </label>
        </div>
      </div>
    </div>
    <div class="my-flex-column">
      <span class="label">Help & Support</span>
      <p
        class="text-gray-700"
        style="margin-top: -5px"
      >
        Having problems? Try reloading Konvey or updating your browser to the
        latest version.
        <a href="text-blue-500 btn-link cursor-pointer">
          Email support here
          <span class="mdi mdi-open-in-new"></span>
        </a>
      </p>
      <div class="mt-2">
        <button
          type="button" class="rounded-md bg-blue-500 hover:bg-blue-700 text-white px-6 py-2 mr-3 bold"
          @click="checkUpdate"
        >
          Reload
        </button>
        <button
          type="button" class="rounded-md bg-white border border-blue-500 hover:bg-blue-600 text-blue-500 
          hover:text-white px-4 py-2 mx-3 bold"
          @click="helpDesk"
        >
          Help Support
        </button>
      </div>
    </div>
  </div>
  <div class="footer flex flex-row items-center space-between px-3 py-2">
    <div class="my-flex-column">
      <span class="text-black font-bold">Account</span>
      <span class="text-black"> {{  user_email }}</span>
    </div>

    <button
      type="button"
      class="rounded-md bg-blue-500 hover:bg-blue-700 text-white px-5 py-2 whitespace-nowrap text-bold"
      @click="sign_out"
    >
      Sign out
    </button>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores/app.store';
import { myToast } from '@/utils/alerts';

const copy = ref(true)
const recording_preview = ref(true)
const mirror_camera = ref(false)

const shape_rounded = ref(false)
const shape_s_rounded = ref(false)
const shape_square = ref(true)
const user_email = ref('')
function mark_shape(t: string) {
  if (t == 'square') {
    persist_setting('konvey_shape', 'square')
    useAppStore().camera_shape = 'square'
    shape_rounded.value = false
    shape_s_rounded.value = false
  } else if (t == 'rounded') {
    useAppStore().camera_shape = 'rounded'
    persist_setting('konvey_shape', 'rounded')
    shape_s_rounded.value = false
    shape_square.value = false
  } else {
    useAppStore().camera_shape = 's_rounded'
    persist_setting('konvey_shape', 's_rounded')
    shape_rounded.value = false
    shape_square.value = false
  }

  myToast('Settings saved succeesfully')
}

function checkUpdate(){
  chrome.runtime.requestUpdateCheck()
  myToast('Konvey has been updated')
}

function helpDesk(){
  chrome.tabs.create({ url: useAppStore().konvey_base_url })
}

function get_user_email() {
  chrome.storage.local.get('konvey_user', (result) => {
    user_email.value = result.konvey_user.email
  })
}

async function persist_setting(key, value) {
  chrome.storage.local.set({ [key]: value })
  return true
}
async function sign_out() {
  chrome.action.setPopup({ popup: 'src/popup/index.html' })
  await chrome.storage.local.clear()
  chrome.tabs.create({ url: 'src/login/index.html' })
  return true
}

onMounted(() => {
  chrome.storage.local.get(
     [
  //     'konvey_copy',
  //     'konvey_recording_preview',
  //     'konvey_mirror_camera',
      'konvey_shape',
     ],
     (result) => {
  //     copy.value = result.konvey_copy
  //     recording_preview.value = result.konvey_recording_preview
  //     mirror_camera.value = result.konvey_mirror_camera
      shape_rounded.value = result.konvey_shape == 'rounded'
      shape_s_rounded.value = result.konvey_shape == 's_rounded'
      shape_square.value = result.konvey_shape == 'square'
    }
   )

  get_user_email()
})

watch(copy, (newValue) => {
  chrome.storage.sync.set({ konvey_copy: newValue })
  myToast('Preference updated successfully')
})

watch(recording_preview, (newValue) => {
  chrome.storage.sync.set({ konvey_recording_preview: newValue })
  myToast('Preference updated successfully')
})

watch(mirror_camera, (newValue) => {
  chrome.storage.sync.set({ konvey_mirror_camera: newValue })
  myToast('Preference updated successfully')
})
</script>

<style scoped>
.content-wrapper {
  display: flex;
  flex-flow: column nowrap;
  background-color: #fff;
  padding: 0px 12px;
  min-height: 400px;
}

.text-h3 {
  font-size: large;
  color: rgb(24, 24, 24);
  font-weight: 700;
  text-transform: capitalize;
}

.input-field {
  width: 100%;
  line-height: 1rem;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: small;
  color: #001;
}
.input-field::placeholder {
  font-size: small;
}

.label {
  font-size: small;
  font-weight: 600;
  display: flex;
  margin: 3px 0;
  margin-left: -2px !important;
  color: #001;
}
.icon {
  font-size: large;
}

.input-btn {
  padding: 8px !important;
  background-color: #eee;
  border: 1px solid #bbb;
}

.footer {
  position: absolute;
  bottom: 0;
  background-color: #eff3ff;
}
</style>
