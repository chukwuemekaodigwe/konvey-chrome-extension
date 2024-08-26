<template>
  <div class="m-4 container">
    <img
      src="/logo.png"
      alt="Konvey Logo"
      class="mx-auto mb-4"
    />

    <div
      v-if="failed && !success"
      class="bg-red-100 p-2 text-center mt-8"
    >
      <p class="italic text-red-600 font-bold">Sign In Failed</p>
      <p class="italic">Please check your email and password.</p>
    </div>

    <div
      v-if="!success"
      class="bg-white p-6 rounded-lg shadow-md"
    >
      <h2 class="text-2xl font-bold mb-4">Sign In</h2>
      <form @submit.prevent="submitForm">
        <input
          v-model="form.email"
          type="email"
          required
          placeholder="Email"
          class="input-field"
        />
        <div class="mx-0 w-full mb-2">
          <input
            v-model="form.password"
            :type="show ? 'text' : 'password'"
            required
            placeholder="Password"
            class="input-field"
          />
          <label
            for="show"
            class="cursor-pointer"
          >
            <input
              id="show"
              v-model="show"
              type="checkbox"
            />
            <span class="mx-2">Show Password</span>
          </label>
        </div>

        <button
          type="submit"
          class="bg-blue-500 text-white mt-2 px-4 py-2 rounded hover:bg-blue-700"
          :disabled="processing"
        >
          <span
            v-if="processing"
            class="mdi mdi-12px mdi-spin mdi-dots-circle"
          ></span>
          Sign In
        </button>

        <div class="flex flex-row mt-4">
          <small class="block">
            No account yet,
            <a
              href="https://dashboard.konvey.app/sign_up"
              target="_blank"
              rel="noopener noreferrer"
              class="text-blue-500"
            >
              Sign up
            </a>
          </small>
          <span class="mx-4">|</span>
          <small class="block">
            <a
              href="https://dashboard.konvey.app/forgot_password"
              target="_blank"
              rel="noopener noreferrer"
              class="text-blue-500"
            >
              Forgot password?
            </a>
          </small>
        </div>
      </form>
    </div>

    <div
      v-else
      class="w-max-2xl text-center mt-8"
    >
      <h2 class="text-2xl font-bold mb-4">Login Successful!</h2>
      <div class="flex flex-col items-center justify-center">
        <span
          style="font-size: 5rem"
          class="mdi mdi-check-circle-outline text-green-500"
        ></span>
        <h4 class="text-2l font-bold mb-4">
          To get started, click on Konvey icon at extension toolbar, or Press
          Ctrl + Shift + K.
          <br />
          <em>
            You need to grant konvey permanent permission to access your camera
            and microphone,
            <br />
            requesting shortly ....
          </em>
        </h4>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useAppStore } from '@/stores/app.store'
import { myToast } from '@/utils/alerts'
import { onMounted, reactive, ref } from 'vue'

const appStore = useAppStore()

const form = reactive({
  email: '',
  password: '',
})

const processing = ref(false)
const success = ref(false)
const failed = ref(false)
const show = ref(false)

const submitForm = async () => {
  if (!form.email.trim() || !form.password.trim()) {
    alert('Please fill in all fields')
    return
  }

  processing.value = true

  try {
    const response = await fetch(`${appStore.baseURL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: form.email, password: form.password }),
    })
    const data = await response.json()
    processing.value = false
    if (!data.success) {
      failed.value = true
      login_failure()
    } else if (data.success) {
      success.value = true
      chrome.storage.local.set({ konvey_token: data.data.token })
      chrome.storage.local.set({ konvey_user: data.data })
      chrome.storage.local.set({
        konvey_base_url: 'https://api.konvey.app/api',
      })
      login_success()
      setTimeout(() => {
        requestPermission()
      }, 1000)
    }
  } catch (error) {
    failed.value = true
    login_failure()
  } finally {
    processing.value = false
  }
}

const login_success = () => {
  chrome.storage.local.set({ konvey_logged_in: true })
  chrome.action.setPopup({ popup: 'src/dashboard/index.html' })
}

const login_failure = () => {
  chrome.storage.local.set({ konvey_logged_in: false })
  chrome.action.setPopup({ popup: 'src/popup/index.html' })
}

const request_permission = async () => {
  await chrome.storage.local.set({ konvey_videoUrl: '' })
  const data = {
    video: true,
    audio: true,
    type: 'camera',
    height: 0,
    width: 0,
    quality: 'hd',
  }
  useAppStore().captureSetting = data
  chrome.tabs.update({ url: '/src/addon/index.html' })
}
async function checkPermission(permissionName: string) {
  try {
    const result = await navigator.permissions.query({ name: permissionName })
    return result.state // "granted", "denied", or "prompt"
  } catch (error) {
    console.error('Error checking permission:', error)
    return null
  }
}

async function requestPermission() {
  // Check for camera access
  navigator.mediaDevices
    .getUserMedia({ video: true, audio: true })
    .then((result) => {
      console.log('Permission granted for camera')
      result.getTracks().forEach((track) => track.stop())
    })
    .catch((err) => {
      console.log(err)
    })

  // Check for microphone access
  checkPermission('microphone').then((state) => {
    if (state != 'granted') {
      myToast(
        'Please grant konvey permanent permission to access your camera and microphone'
      )
      setTimeout(() => {
        requestPermission()
      }, 3000)
    } else {
      myToast('Permission granted successfully! Bravo!!! Record your first video')
      setTimeout(() => {
        request_permission()
      }, 2000)
    }
  })
}

onMounted(() => {
  chrome.storage.local.set({ small_camera_started: false })
  document.querySelector('iframe#konveycamera')?.remove()
  // Add any initialization logic here if needed
})
</script>
<style scoped>
.container img {
  width: 200px;
}

form {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.input-field {
  width: 100%;
  padding: 10px;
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
</style>
