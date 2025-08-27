<template>
  <div class="min-h-screen flex flex-col bg-gray-50">
    <!-- Header -->
    <header class="bg-white p-4 shadow flex justify-between items-center">
      <h2 class="text-lg font-semibold">Chat with {{ chatName }}</h2>
      <button @click="goBack" class="text-sm text-blue-600 hover:underline">Back</button>
    </header>

    <!-- Messages -->
    <div class="flex-1 p-4 overflow-y-auto space-y-2">
      <div v-for="(msg, i) in messages" :key="i" class="flex">
        <div
          :class="msg.isMine ? 'ml-auto bg-blue-500 text-white' : 'mr-auto bg-gray-200 text-gray-800'"
          class="px-4 py-2 rounded-lg max-w-xs"
        >
          {{ msg.text }}
        </div>
      </div>
    </div>

    <!-- Input -->
    <footer class="bg-white p-4 flex gap-2">
      <input
        v-model="newMessage"
        type="text"
        placeholder="Type a message..."
        class="flex-1 border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
        @keyup.enter="sendMessage"
      />
      <button
        @click="sendMessage"
        class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
      >
        Send
      </button>
    </footer>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const chatName = ref(`Room ${route.params.id}`)
const newMessage = ref('')
const messages = ref([
  { text: 'Hello!', isMine: false },
  { text: 'Hi there!', isMine: true },
])

const sendMessage = () => {
  if (newMessage.value.trim()) {
    messages.value.push({ text: newMessage.value, isMine: true })
    newMessage.value = ''
  }
}

const goBack = () => {
  router.push('/chat')
}
</script>
