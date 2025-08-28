<template>
  <div class="min-h-screen bg-gray-100 flex">
    <!-- Sidebar -->
    <aside class="w-1/4 bg-white shadow-md p-4 flex flex-col">
      <h2 class="text-lg font-semibold mb-4">Chats</h2>
      <ul class="flex-1 space-y-2 overflow-y-auto">
        <li
          v-for="chat in chats"
          :key="chat.id"
          class="p-3 rounded-lg hover:bg-gray-200 cursor-pointer"
          @click="selectChat(chat)"
        >
          {{ chat.subject }}
        </li>
      </ul>

      <!-- Tombol Logout -->
      <button
        @click="handleLogout"
        class="mt-4 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition"
      >
        Logout
      </button>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col">
      <!-- Jika belum pilih chat -->
      <div
        v-if="!activeChat"
        class="flex-1 flex items-center justify-center text-gray-600"
      >
        <p>Select a chat to start messaging</p>
      </div>

      <!-- Jika ada chat aktif -->
      <div v-else class="flex flex-col h-full">
        <!-- Header Chat -->
        <header class="p-4 bg-white shadow flex items-center">
          <h2 class="font-semibold text-gray-800">
            #{{ activeChat.id }} - {{ activeChat.subject }}
          </h2>
        </header>

        <!-- Messages -->
        <div class="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50">
          <div
            v-for="(msg, index) in messages"
            :key="index"
            :class="msg.sender === 'me' ? 'text-right' : 'text-left'"
          >
            <span
              class="inline-block px-3 py-2 rounded-lg"
              :class="msg.sender === 'me'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800'"
            >
              {{ msg.text }}
            </span>
          </div>
        </div>

        <!-- Input Pesan -->
        <form
          @submit.prevent="sendMessage"
          class="p-4 bg-white flex items-center space-x-2 border-t"
        >
          <input
            v-model="newMessage"
            type="text"
            placeholder="Type a message..."
            class="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring focus:ring-blue-300"
          />
          <button
            type="submit"
            class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Send
          </button>
        </form>
      </div>
    </main>
  </div>
</template>

<script setup>
definePageMeta({ middleware: 'auth' })

import { useRouter } from 'vue-router'
import { ref, onMounted, onUnmounted } from 'vue'
import * as Ably from 'ably'

const router = useRouter()
const baseUrl = useRuntimeConfig().public.baseUrl

const chats = ref([])
const activeChat = ref(null)
const messages = ref([])
const newMessage = ref('')
const userId = ref(null)

let ablyRealtime = null
let ablyChannel = null

// Load tiket aktif user
onMounted(async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await $fetch(`${baseUrl}/api/support/my-ticket`, {
      headers: { Authorization: `Bearer ${token}` },
    })

    if (response?.ticket) {
      chats.value = [response.ticket]
      activeChat.value = response.ticket
      userId.value = response.ticket.user_id
      await loadMessages(response.ticket.id)
      setupRealtime(response.ticket.id)
    } else {
      alert('Belum ada tiket, silakan buat tiket dulu.')
      router.push('/support')
    }
  } catch (err) {
    console.error('Gagal mengambil tiket:', err)
    router.push('/support')
  }
})

const setupRealtime = (ticketId) => {
  if (ablyRealtime) ablyRealtime.close()
  ablyRealtime = new Ably.Realtime({ key: 'tvnG9Q.RF19Ng:xhFD6ADvokrikDAh4Cd0YCbwzX7An65SshhTyXpuqIo' })
  ablyChannel = ablyRealtime.channels.get(`support.${ticketId}`)

  ablyChannel.subscribe('new-message', (msg) => {
    messages.value.push({
      sender: msg.data.sender_id === userId.value ? 'me' : 'other',
      text: msg.data.body,
    })
  })
}

const selectChat = async (chat) => {
  activeChat.value = chat
  messages.value = []
  await loadMessages(chat.id)
  setupRealtime(chat.id)
}

// Load pesan awal
const loadMessages = async (conversationId) => {
  try {
    const token = localStorage.getItem('token')
    const res = await $fetch(`${baseUrl}/api/support/conversations/${conversationId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })

    if (res?.conversation?.messages) {
      messages.value = res.conversation.messages.map(m => ({
        sender: m.sender_id === userId.value ? 'me' : 'other',
        text: m.body,
      }))
    }
  } catch (err) {
    console.error('Gagal load messages:', err)
  }
}

// Kirim pesan
const sendMessage = async () => {
  if (!newMessage.value.trim() || !activeChat.value) return
  try {
    const token = localStorage.getItem('token')
    await $fetch(`${baseUrl}/api/support/conversations/${activeChat.value.id}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: { body: newMessage.value },
    })
    newMessage.value = ''
  } catch (err) {
    console.error('Gagal kirim pesan:', err)
  }
}

onUnmounted(() => {
  if (ablyChannel) ablyChannel.detach()
  if (ablyRealtime) ablyRealtime.close()
})

// Logout
const handleLogout = async () => {
  try {
    const token = localStorage.getItem('token')
    await $fetch(`${baseUrl}/api/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    localStorage.removeItem('token')
    router.push('/')
  } catch (err) {
    console.error('Logout gagal!', err)
  }
}
</script>
