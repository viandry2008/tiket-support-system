<template>
  <div>
    <h1>Welcome to Nuxt 3!</h1>
    <p>This is the index page.</p>  
  </div>
</template>

<script setup>
definePageMeta({
  middleware: () => {
    return navigateTo('/auth/login')
  }
})
</script>

<style>

</style>