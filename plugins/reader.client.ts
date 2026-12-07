// Learn who is logged in as soon as the app starts, so bookmark icons and the header are correct.
export default defineNuxtPlugin(() => {
  void useReader().init()
})
