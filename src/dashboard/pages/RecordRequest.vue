<template>
  <div class="content-wrapper">
    <div class="my-flex-column mt-2">
      <label for="label">Label</label>
      <div class="my-flex-row inputs">
        <input
          id="label"
          v-model="label"
          type="text"
          class="input-field bg-transparent"
          style="flex: 4"
          placeholder="Input label"
          @keypress.enter="createRequest"
        />
        <button
          class="bg-gray-400 text-black rounded input-btn ml-2"
          type="button"
          style="flex: 2"
          @click="createRequest()"
        >
          <span
            v-if="processing"
            class="mdi mdi-spin mdi-dots-circle"
          ></span>
          Create Request
        </button>
      </div>
    </div>

    <div class="my-flex-column mt-2">
      <label for="label">Your link is ready</label>
      <div class="my-flex-row inputs">
        <input
          id="label"
          v-model="response"
          type="text"
          class="input-field"
          style="flex: 4"
          readonly
          placeholder="Generate Video link"
        />
        <button
          class="bg-white text-blue-500 hover:text-blue-700 font-bold rounded-lg ml-2 my-flex-row my-flex-row-justify p-1"
          type="button"
          style="flex: 2"
          @click="copyToClipboard(response)"
        >
          <span class="mdi icon mdi-link"></span>
          <span>Copy link</span>
        </button>
      </div>
    </div>

    <div class="my-flex-column mt-2">
      <label for="label">Most Recent Labels</label>
      <div
        v-if="!requests.length"
        class="flex flex-row items-center justify-between mx-auto"
      >
        <span
          class="mdi mdi-spin mdi-dots-circle opacity-3"
          style="font-size: 5rem"
        ></span>
      </div>
      <table
        v-else
        class="text-sm text-left rtl:text-right text-gray-500"
      >
        <thead class="text-xs text-gray-700 capitalize bg-gray-50">
          <tr>
            <th
              scope="col"
              class="px-2 py-2"
            >
              #
            </th>
            <th
              scope="col"
              class="px-1 py-2"
            >
              Label
            </th>
            <th
              scope="col"
              class="px-1 py-2"
            >
              Link URL
            </th>
            <th
              scope="col"
              class="px-1 py-2 text-center"
            >
              No of Recordings
            </th>
            <th
              scope="col"
              class="px-1 py-2 text-center"
            >
              ..
            </th>
          </tr>
        </thead>
        <tbody v-if="show">
          <tr
            v-for="(r, i) in requests"
            :key="i"
            class="bg-white border-b hover:bg-gray-50"
          >
            <th
              scope="row"
              class="px-2 py-2 font-medium text-gray-900 whitespace-nowrap"
            >
              {{ ++i }}
            </th>
            <td
              class="px-1 py-2"
              width="20px"
            >
              {{ r.name }}
            </td>
            <td class="px-1 py-2">{{ get_link(r) }}</td>
            <td class="px-1 py-2 text-center">{{ r.recordings_count }}</td>
            <td class="px-1 py-2 flex flex-row justify-center">
              <span
                class="mdi mdi-link-variant icon mx-0 cursor-pointer"
                @click="copy_link(r)"
              ></span>
              <span
                class="mdi mdi-delete icon mx-2 cursor-pointer"
                @click="delete_link(r)"
              ></span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <div
    class="w-full border-t border-gray-400 footer h-10 my-flex-row"
    style="background-color: #eee; margin-top: -10px"
  >
    <label
      for="label"
      class="cursor-pointer"
      @click="open_page()"
    >
      Open Request Links &nbsp;
      <span class="mdi mdi-open-in-new"></span>
    </label>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores/app.store'
import { getRequests, deleteRequest } from '@/utils/RemoteFetch'
import { myToast } from '@/utils/alerts'
const label = ref('')
const response = ref('')
const processing = ref(false)
const requests = ref([])

function get_link(r) {
  const x = '/' + r.record_link.split('/').slice(3, 5).join('/')
  return x
}

async function copyToClipboard(text: string) {
  await navigator.clipboard.writeText(text)
  myToast('Link copied')
}
async function copy_link(link: any) {
  try {
    await navigator.clipboard.writeText(link.record_link)
    myToast('Link copied')
  } catch ($e) {
    myToast('Ohh, Not copied')
  }
}

const createRequest = async () => {
  if (!label.value) {
    myToast('Label is required')
    return
  }
  processing.value = true
  let token = await chrome.storage.local.get('konvey_token')

  let result
  await fetch('https://api.konvey.app/api/recordings/new-request', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token.konvey_token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      label: label.value,
      request_type: 'link',
    }),
  })
    .then(async (res) => {
      result = await res.json()
      response.value = result.data.record_link
      requestsList()
      myToast('Link created successfully')
      processing.value = false
      label.value = ''
    })
    .catch((err) => {
      myToast('Error creating link')
      return //console.log(err)
    })
}

const show = ref(true)
const getRequestLinks = () => {
  return getRequests()
}

function requestsList() {
  getRequestLinks()
    .then((res) => {
      show.value = false
      requests.value = res.data.data
      requests.value = requests.value.filter((r, i) => i < 4)
      show.value = true
    })
    .catch((err) => {
      //console.log(err)
      myToast('Error loading links')
    })
}

function open_page() {
  return chrome.tabs.create({
    url: 'https://dashboard.konvey.app/requested-links',
  })
}

function delete_link(link: object) {
  deleteRequest(link.id)
    .then((res) => {
      myToast('Link deleted')
      requestsList()
    })
    .catch((err) => {
      myToast('error deleting link')
      //console.log(err)
    })
}

onMounted(async () => {
  setTimeout(() => {
    requestsList()
  }, 1000)
})
</script>

<style scoped>
.content-wrapper {
  display: flex;
  flex-flow: column nowrap;
  background-color: #eee;
  padding: 2px 10px;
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

label {
  font-size: small;
  font-weight: 600;
  display: block;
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
}

table {
  margin-left: -2px !important;
}
td,
th {
  font-size: small;
}
</style>
