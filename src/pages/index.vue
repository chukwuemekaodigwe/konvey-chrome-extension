<template>
  <div class="m-4">
    <img src="/site-logo.svg" alt="Konvey Logo" class="mx-auto mb-4" />
    <div class="bg-white p-6 rounded shadow-md">
    
      <h1 class="text-2xl font-bold mb-4">Sign In</h1>
      <form action="">
        <input
          id=""
          v-model="form.email"
          type="email"
          name="email"
          placeholder="Email" class="input-field"
        />
        <input
          id=""
          v-model="form.password"
          type="password"
          name="password"
          placeholder="Password" class="input-field"
        />

        <button
          type="button"
          class="bg-blue-500 text-white px-4 py-2 rounded"
          @click="submitForm"
        >
          Login
        </button>
        <div>
          <small>Don't have an account yet, <a href="https://dashboard.konvey.app/sign_up" target="_blank" rel="noopener noreferrer" class="text-blue-500">Sign up</a></small>
          <small>Forgot password? <a href="https://dashboard.konvey.app/forgot_password" target="_blank" rel="noopener noreferrer" class="text-gray-500">Forgot password? </a></small>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const form = reactive({
  email: '',
  password: '',
})

const submitForm = () => {
  // 处理表单提交逻辑
}
</script>

<style scoped></style>
