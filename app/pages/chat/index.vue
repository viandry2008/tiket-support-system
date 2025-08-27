<template>
  <div class="min-h-screen bg-gray-100 flex">
    <!-- Sidebar -->
    <aside class="w-1/4 bg-white shadow-md p-4">
      <h2 class="text-lg font-semibold mb-4">Chats</h2>
      <ul>
        <li
          v-for="chat in chats"
          :key="chat.id"
          class="p-3 rounded-lg hover:bg-gray-200 cursor-pointer"
          @click="selectChat(chat)"
        >
          {{ chat.name }}
        </li>
      </ul>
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
          <h2 class="font-semibold text-gray-800">{{ activeChat.name }}</h2>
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
const chats = ref([
  { id: 1, name: 'John Doe' },
  { id: 2, name: 'Jane Smith' },
  { id: 3, name: 'Team Project' },
])

// state untuk chat aktif
const activeChat = ref(null)

const messages = ref([
  { sender: 'me', text: 'Halo 👋' },
  { sender: 'other', text: 'Hai, apa kabar?' }
])

const newMessage = ref('')

const selectChat = (chat) => {
  activeChat.value = chat
  // bisa juga load messages dari API sesuai chat.id
}

const sendMessage = () => {
  if (!newMessage.value.trim()) return
  messages.value.push({ sender: 'me', text: newMessage.value })
  newMessage.value = ''
}
</script>
