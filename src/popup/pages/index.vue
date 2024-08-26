<script setup lang="ts">
const login = () => {
  // if(window.location.origin.includes('chrome')){
  //   return chrome.tabs.update({ url: '/src/login/index.html' })
  // }else{
    return chrome.tabs.create({ url: '/src/login/index.html' })
  //}
  
}
</script>

<template>
  <div class="bg-white wrapper">
    <div class="logo">
      <img
        src="/logo.png"
        alt=""
      />
    </div>
    <div
      class="mt-4"
      style="text-align: center"
    >
      <h4 class="text-black">Welcome to Konvey</h4>
      <p class="notice mt-3">Please login to continue!</p>
      <div>
        <button
          type="button"
          class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-12"
          @click="login"
        >
          Login
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
h4 {
  font-size: medium;
  font-weight: 700;
}
.logo {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.logo img {
  width: auto;
  height: 50px;
  object-fit: contain;
}
.notice {
  color: #333;
  font-size: 14px;
  margin-bottom: 10px;
}

.wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  width: 100%;
  gap: 20px;
  padding: 20px;
}
button {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 40px;
  background-color: #0070f3;
  color: #fff;
  cursor: pointer;
  margin-top: 70px;
}

</style>
