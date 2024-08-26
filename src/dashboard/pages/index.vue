<template>
  <div class="bg-white wrapper">
    <div class="logo">
      <img
        src="/logo.png"
        alt=""
      />
      <div class="btn_wrapper">
        <button
          type="button"
          title="New Recording"
          class="btn-icon btn-text"
          :class="menu == 'new_record' ? 'active' : ''"
          @click="next_tab('new_record')"
        >
          <span class="mdi mdi-video-outline"></span>
        </button>
        <button
          type="button"
          title="Video Request"
          class="btn-icon btn-text"
          :class="menu == 'requests' ? 'active' : ''"
          @click="next_tab('requests')"
        >
          <span class="mdi mdi-play-circle-outline"></span>
        </button>
        <button
          type="button"
          title="Your Recordings"
          class="btn-icon btn-text"
          :class="menu == 'records' ? 'active' : ''"
          @click="next_tab('records')"
        >
          <span class="mdi mdi-movie-open-play"></span>
        </button>
        <button
          type="button"
          title="Preferences"
          class="btn-icon btn-text"
          :class="menu == 'config' ? 'active' : ''"
          @click="next_tab('config')"
        >
          <span class="mdi mdi-cog-outline"></span>
        </button>
      </div>
    </div>
    <hr class="content-divider" />
    <div class="content">
      <NewRecording v-if="menu == 'new_record'" />
      <RecordRequest
        v-else-if="menu == 'requests'"
        class="translate-x-4"
      />
      <RecordsList v-else-if="menu == 'records'" />
      <Configurations v-else-if="menu == 'config'" />
    </div>
  </div>
</template>
<script setup lang="ts">
import Configurations from './Configurations.vue'
import NewRecording from './NewRecording.vue'
import RecordRequest from './RecordRequest.vue'
import RecordsList from './RecordsList.vue'

const menu = ref('new_record')
//const menu = computed(()=>tab.value)
const next_tab = (t: string) => {
  menu.value = t
}
</script>

<style scoped>
.wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}

body {
  width: 500px !important;
}

.logo {
  display: flex;
  flex-flow: row no-wrap;
  align-items: center;
  justify-content: space-between;
  padding: 10px 1px;
  /* border-bottom: 1px solid rgb(39, 38, 38); */
}

.logo .btn_wrapper {
  display: flex;
  flex-flow: row no-wrap;
  align-items: center;
  justify-content: flex-end;
  flex: 2;
}

.btn-text {
  background-color: transparent;
  padding: 0% 3%;
  color: #444;
  font-size: 1.4rem;
}

.btn-icon:hover,
.active {
  color: #0070f3;
}

.logo img {
  width: auto;
  height: 40px;
  object-fit: contain;
  flex: 1;
}
.content-divider {
  margin-top: 5px;
  color: #333;
}
</style>
