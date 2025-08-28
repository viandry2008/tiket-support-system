/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: true, // otomatis mengikuti setting OS (bisa diganti 'class' kalau mau toggle manual)
    content: [
        "./components/**/*.{vue,js,ts}",
        "./layouts/**/*.vue",
        "./pages/**/*.vue",
        "./plugins/**/*.{js,ts}",
        "./app.vue"
    ],
    theme: {
        extend: {},
    },
    plugins: [],
}
