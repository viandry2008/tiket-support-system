export default defineNuxtRouteMiddleware(() => {
    if (process.client) {
        const token = localStorage.getItem('token')

        // Jika tidak ada token, redirect ke login
        if (!token) {
            return navigateTo('/')
        }
    }
})
