<template>
  <div class="min-h-screen bg-gray-100 flex">
    <!-- Sidebar -->
    <aside class="w-1/4 bg-white shadow-md p-4 flex flex-col">
      <h2 class="text-lg font-semibold mb-4">Daftar Tiket</h2>
      <ul class="flex-1 space-y-2 overflow-y-auto">
        <li
          v-for="ticket in tickets"
          :key="ticket.id"
          class="p-3 rounded-lg hover:bg-gray-200 cursor-pointer"
          @click="selectTicket(ticket)"
        >
          <div class="font-medium">{{ ticket.subject }}</div>
          <div class="text-xs text-gray-500">
            {{ ticket.user?.name }}
          </div>
          <div
            class="text-xs"
            :class="ticket.status === 'open' ? 'text-green-600' : 'text-red-600'"
          >
            Status: {{ ticket.status }}
          </div>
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
        v-if="!activeTicket"
        class="flex-1 flex items-center justify-center text-gray-600"
      >
        <p>Pilih tiket untuk mulai chat</p>
      </div>

      <!-- Jika ada tiket aktif -->
      <div v-else class="flex flex-col h-full">
        <!-- Header Chat -->
        <header
          class="p-4 bg-white shadow flex items-center justify-between"
        >
          <h2 class="font-semibold text-gray-800">
            #{{ activeTicket.id }} - {{ activeTicket.subject }}
          </h2>

          <!-- Dropdown Ubah Status -->
          <select
            v-model="activeTicket.status"
            @change="updateStatus"
            class="border rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring focus:ring-blue-300"
          >
            <option value="open">Open</option>
            <option value="closed">Close</option>
          </select>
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

import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import * as Ably from 'ably'

const router = useRouter()
const baseUrl = useRuntimeConfig().public.baseUrl

const tickets = ref([])
const activeTicket = ref(null)
const messages = ref([])
const newMessage = ref('')
const agentId = ref(null)

let ablyRealtime = null
let ablyChannel = null

// Ambil daftar tiket aktif agent
onMounted(async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await $fetch(`${baseUrl}/api/agent/support/active`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    tickets.value = response.data || []
  } catch (err) {
    console.error('Gagal ambil tiket agent', err)
  }
})

// Pilih tiket untuk buka percakapan
const selectTicket = async (ticket) => {
  activeTicket.value = ticket
  messages.value = []
  agentId.value = ticket.agent_id || null

  // Assign agent jika tiket belum ada agent
  if (!agentId.value) {
    try {
      const token = localStorage.getItem('token')
      await $fetch(
        `${baseUrl}/api/agent/support/conversations/${ticket.id}/assign`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }
      )
      agentId.value = 'me'
    } catch (err) {
      console.error('Gagal assign tiket', err)
    }
  }

  await loadMessages(ticket.id)

  // Setup realtime Ably
  if (ablyRealtime) ablyRealtime.close()
  ablyRealtime = new Ably.Realtime({ key: 'tvnG9Q.RF19Ng:xhFD6ADvokrikDAh4Cd0YCbwzX7An65SshhTyXpuqIo' })
  ablyChannel = ablyRealtime.channels.get(`support.${ticket.id}`)

  ablyChannel.subscribe('new-message', (msg) => {
    messages.value.push({
      sender: msg.data.sender_id === agentId.value ? 'me' : 'other',
      text: msg.data.body,
    })
  })
}

// Load pesan awal
const loadMessages = async (conversationId) => {
  try {
    const token = localStorage.getItem('token')
    const res = await $fetch(
      `${baseUrl}/api/support/conversations/${conversationId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    )
    if (res?.conversation?.messages) {
      messages.value = res.conversation.messages.map((m) => ({
        sender: m.sender_id === agentId.value ? 'me' : 'other',
        text: m.body,
      }))
    }
  } catch (err) {
    console.error('Gagal load messages', err)
  }
}

// Kirim pesan agent
const sendMessage = async () => {
  if (!newMessage.value.trim() || !activeTicket.value) return
  try {
    const token = localStorage.getItem('token')
    await $fetch(
      `${baseUrl}/api/support/conversations/${activeTicket.value.id}/messages`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: { body: newMessage.value },
      }
    )
    newMessage.value = ''
  } catch (err) {
    console.error('Gagal kirim pesan', err)
  }
}

// 🔹 Ubah status tiket
const updateStatus = async () => {
  if (!activeTicket.value) return
  try {
    const token = localStorage.getItem('token')
    await $fetch(
      `${baseUrl}/api/agent/support/conversations/${activeTicket.value.id}/status`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: { status: activeTicket.value.status },
      }
    )

    // update daftar tiket agar konsisten
    const idx = tickets.value.findIndex((t) => t.id === activeTicket.value.id)
    if (idx !== -1) tickets.value[idx].status = activeTicket.value.status
  } catch (err) {
    console.error('Gagal ubah status tiket', err)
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
    console.error('Logout gagal', err)
  }
}
</script>
