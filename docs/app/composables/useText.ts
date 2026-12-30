/** A component's texts in the page's language: `const text = useText({ en: {…}, es: {…} })`. */
export function useText<K extends string>(texts: Record<'en' | 'es', Record<K, string>>) {
  const { locale } = useDocusI18n()
  return computed(() => (locale.value === 'es' ? texts.es : texts.en))
}
