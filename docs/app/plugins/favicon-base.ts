// Docus (5.15) hard-codes /favicon.ico, a 404 when the site has a base path (GitHub Pages).
// Fixed as the tags are resolved, so the browser's copy of the head has the right address too.
// Same as in razcue/agent-kit.
export default defineNuxtPlugin(() => {
  const { baseURL } = useRuntimeConfig().app
  injectHead().hooks.hook('tags:resolve', ({ tags }) => {
    for (const tag of tags) {
      if (tag.tag === 'link' && tag.props.href === '/favicon.ico') tag.props.href = `${baseURL}favicon.ico`
    }
  })
})
