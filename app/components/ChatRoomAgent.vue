<template>
  <div class="flex flex-col h-[70vh] border rounded shadow">
    <!-- Messages -->
    <div class="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50">
      <div
        v-for="(msg, idx) in messages"
        :key="idx"
        :class="msg.from === 'agent' ? 'text-right' : 'text-left'"
      >
        <span
          class="inline-block px-3 py-2 rounded-lg"
          :class="msg.from === 'agent' ? 'bg-blue-500 text-white' : 'bg-gray-200'"
        >
          {{ msg.text }}
        </span>
      </div>
    </div>

    <!-- Input -->
    <div class="flex border-t p-2">
      <input
        v-model="newMessage"
        type="text"
        placeholder="Tulis pesan..."
        class="flex-1 border rounded px-3 py-2"
        @keyup.enter="sendMessage"
      />
      <button
        @click="sendMessage"
        class="ml-2 px-4 py-2 bg-blue-500 text-white rounded"
      >
        Kirim
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import Ably from "ably";

const props = defineProps({ ticket: Object });

const messages = ref([]);
const newMessage = ref("");

let channel;

onMounted(() => {
  const ably = new Ably.Realtime({ key: "tvnG9Q.RF19Ng:xhFD6ADvokrikDAh4Cd0YCbwzX7An65SshhTyXpuqIo" });
  channel = ably.channels.get(`ticket-${props.ticket.id}`);

  channel.subscribe("message", (msg) => {
    messages.value.push(msg.data);
  });
});

const sendMessage = () => {
  if (!newMessage.value.trim()) return;
  const msg = { from: "agent", text: newMessage.value };
  channel.publish("message", msg);
  messages.value.push(msg);
  newMessage.value = "";
};
</script>
