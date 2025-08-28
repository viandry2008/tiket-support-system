<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
      <h2 class="text-2xl font-bold text-gray-800 text-center mb-6">Welcome Back</h2>
      <form @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-600">Email</label>
          <input
            v-model="email"
            type="email"
            placeholder="Enter your email"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-600">Password</label>
          <input
            v-model="password"
            type="password"
            placeholder="Enter your password"
            class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
          :disabled="loading"
        >
          <span v-if="loading">Loading...</span>
          <span v-else>Sign In</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ref } from 'vue'

const router = useRouter()
const email = ref('')
const password = ref('')
const loading = ref(false)
const baseUrl = useRuntimeConfig().public.baseUrl

const handleLogin = async () => {
  if (!email.value || !password.value) {
    alert('Email & password harus diisi!')
    return
  }

  try {
    loading.value = true

    const response = await $fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      body: {
        email: email.value,
        password: password.value,
      },
    })

    if (response?.token) {
      // Simpan token
      localStorage.setItem('token', response.token)

      // Cek role user
      if (response.user.role === 'user') {
        // cek tiket user
        const ticketRes = await $fetch(`${baseUrl}/api/support/my-ticket`, {
          headers: { Authorization: `Bearer ${response.token}` },
        })

        if (ticketRes?.ticket) {
          router.push('/chat') // jika ada tiket, langsung ke chat
        } else {
          router.push('/support') // jika belum ada tiket, buat tiket dulu
        }
      } else if (response.user.role === 'agent') {
        router.push('/dashboard')
      } else {
        alert('Role tidak dikenali!')
      }
    } else {
      alert(response.message || 'Login gagal')
    }
  } catch (error) {
    console.error(error)
    alert('Terjadi kesalahan, coba lagi!')
  } finally {
    loading.value = false
  }
}
</script>

