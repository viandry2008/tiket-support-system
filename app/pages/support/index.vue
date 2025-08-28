<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="w-full max-w-lg bg-white shadow-md rounded-lg p-6">
      <!-- Loading -->
      <div v-if="loading" class="text-center py-10 text-gray-600">
        Checking your ticket...
      </div>

      <!-- Jika tidak ada tiket, tampilkan form -->
      <div v-else>
        <h2 class="text-xl font-bold mb-4">Buat Tiket Support</h2>

        <form @submit.prevent="submitTicket" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Subject</label>
            <input
              v-model="subject"
              type="text"
              placeholder="Masukkan subject"
              class="w-full border rounded-lg px-4 py-2 focus:ring focus:ring-blue-300"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              v-model="description"
              rows="4"
              placeholder="Jelaskan masalah anda..."
              class="w-full border rounded-lg px-4 py-2 focus:ring focus:ring-blue-300"
            ></textarea>
          </div>

          <button
            type="submit"
            class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
            :disabled="submitting"
          >
            <span v-if="submitting">Mengirim...</span>
            <span v-else>Kirim Tiket</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const subject = ref('')
const description = ref('')
const loading = ref(true)
const submitting = ref(false)
const baseUrl = useRuntimeConfig().public.baseUrl

onMounted(async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await $fetch(`${baseUrl}/api/support/my-ticket`, {
      headers: { Authorization: `Bearer ${token}` },
    })

    if (response?.ticket) {
      router.push('/chat')
      return
    }
  } catch (error) {
    console.error('Gagal cek tiket:', error)
  } finally {
    loading.value = false
  }
})

const submitTicket = async () => {
  if (!subject.value || !description.value) {
    alert('Subject & description wajib diisi!')
    return
  }

  try {
    submitting.value = true
    const token = localStorage.getItem('token')

    const response = await $fetch(`${baseUrl}/api/support/ticket`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: { subject: subject.value, description: description.value },
    })

    if (response?.conversation) {
      alert('Tiket berhasil dibuat!')
      router.push('/chat')
    } else {
      alert('Gagal membuat tiket!')
    }
  } catch (error) {
    console.error(error)
    alert('Gagal membuat tiket!')
  } finally {
    submitting.value = false
  }
}
</script>


