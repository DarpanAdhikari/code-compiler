import type { FileLanguage } from '../workspace/types'

function parserForLanguage(language: FileLanguage) {
  if (language === 'html' || language === 'svg') return 'html'
  if (language === 'css') return 'css'
  if (language === 'js') return 'babel'
  if (language === 'json') return 'json'
  return null
}

export async function formatCode(code: string, language: FileLanguage) {
  if (!code.trim()) return code
  const parser = parserForLanguage(language)
  if (!parser) return code

  try {
    const prettier = await import('prettier/standalone')
    const pluginModules = await Promise.all([
      import('prettier/plugins/html'),
      import('prettier/plugins/postcss'),
      import('prettier/plugins/babel'),
      import('prettier/plugins/estree'),
    ])
    const plugins = pluginModules.map((module) => module.default ?? module)

    return await prettier.format(code, {
      parser,
      plugins,
      printWidth: 90,
      tabWidth: 2,
      semi: false,
      singleQuote: true,
    })
  } catch {
    return code
  }
}
