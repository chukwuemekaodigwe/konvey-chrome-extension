<template>
  <div class="content-wrapper">
    <div class="my-flex-column mt-1">
      <label
        for="label"
        class="text-h6"
      >
        My Recordings
      </label>
      <div
        v-if="!records.length"
        class="flex flex-row items-center justify-between mx-auto"
      >
        <span
          class="mdi mdi-spin mdi-dots-circle opacity-3"
          style="font-size: 5rem"
        ></span>
      </div>
      <table
        v-else
        class="w-full text-sm text-left rtl:text-right text-gray-700"
      >
        <tbody>
          <tr
            v-for="r, i in records" :key="i"
            class="flex flex-row items-center justify-space-between"
          >
            <th
              scope="column"
              class="px-2 py-2 w-30 font-medium text-gray-900 whitespace-nowrap"
            >
              <img
                class="rounded ml-n-1"
                style="width: 50px"
                src="/single.png"
                alt=""
                srcset=""
              />
            </th>
            <td class="px-1 py-1 w-60">
              <div>
                <a
                  :href="get_link(r)"
                  target="_blank"
                  class="text-blue-500"
                >
                  {{ r.title }}
                </a>
              </div>
             
              <div class="italic text-small">{{ r.date_recorded }}</div>
            </td>

            <td class="px-1 py-2 flex flex-row justify-center">
              <a
                class="text-blue-500"
                @click="copy_link(r)"
              >
                <span
                  class="mdi mdi-link-variant icon mx-2 cursor-pointer"
                ></span>
              </a>
              <a
                class="text-blue-500"
                @click="delete_link(r)"
              >
                <span
                  class="mdi mdi-delete icon mx-2 cursor-pointer"
                ></span>
              </a>
             
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  <div
    class="w-full border-t border-gray-400 h-10 my-flex-row footer"
    style="margin-top: -10px"
  >
    <label
      for="label"
      class="cursor-pointer"
      @click="open_page"
    >
      Open Records &nbsp;
      <span class="mdi mdi-open-in-new"></span>
    </label>
  </div>
</template>

<script setup lang="ts">
import { sendMessage } from 'webext-bridge/popup'
import { fetchData } from '@/utils/RemoteFetch'
import { myToast } from '@/utils/alerts'
const records = ref([])

function get_link(r) {
  return `http://${r.domain}/share/${r.id}`
}
async function copy_link(link: any) {
  try {
    await navigator.clipboard.writeText(get_link(link))
    myToast('Link copied successfully')
  } catch ($e) {
    myToast('Error copying link')
  }
}

const getRecords = () => {
  return fetchData('/recordings/my-recordings', 'GET')
}

function recordsList() {
  getRecords()
    .then((res) => {
      records.value = res.data.data
      records.value = records.value.filter((r, i) => i < 5)
     // console.log(records.value)
    })
    .catch((err) => {
      myToast('Error loadings records')
      //console.log(err)
    })
}

function open_page() {
  return chrome.tabs.create({
    url: 'https://dashboard.konvey.app/my-recordings',
  })
}


function delete_link(link: object) {
  //console.log(link)
  fetchData('/categories/' + link.id + '/delete', 'DELETE')
    .then((res) => {
      myToast('Record deleted successfully')
      recordsList()
    })
    .catch((err) => {
      myToast('An error occurred')
     // console.log(err)
    })
}

onMounted(async () => {
  setTimeout(() => {
    recordsList()
  }, 1000)
})
</script>

<style scoped>
.content-wrapper {
  display: flex;
  flex-flow: column nowrap;
  background-color: #eee;
  padding: 5px 10px;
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
  bottom: 0px;
}

.text-small{
  font-size: x-small;
}

tr{
  padding: 0%;
  margin: 0px;
}
</style>
