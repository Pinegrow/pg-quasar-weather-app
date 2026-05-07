import baseConfig from './quasar.config.pinegrow-base'
import { liveDesigner } from '@pinegrow/vite-plugin'

const PINEGROW_PLUGIN_NAME = 'pinegrow:live-designer'

function pluginName(pluginEntry: unknown) {
  if (!pluginEntry) return null
  if (Array.isArray(pluginEntry)) return pluginName(pluginEntry[0])
  if (typeof pluginEntry === 'function') return pluginEntry.name || null
  if (typeof pluginEntry === 'object' && 'name' in pluginEntry) {
    return String((pluginEntry as { name?: string }).name)
  }
  return null
}

function hasPinegrowPlugin(plugins: unknown[]) {
  return plugins.some(plugin => pluginName(plugin) === PINEGROW_PLUGIN_NAME)
}

function withPinegrow(config: any) {
  config.build ||= {}
  config.build.vitePlugins ||= []

  if (!hasPinegrowPlugin(config.build.vitePlugins)) {
    config.build.vitePlugins.push(
      liveDesigner({
        quasar: {
          configPath: 'quasar.config.ts',
          restartOnThemeUpdate: true,
        },
      }),
    )
  }

  return config
}

export default async function managedQuasarConfig(ctx: any) {
  const config =
    typeof baseConfig === 'function' ? await baseConfig(ctx) : baseConfig

  return withPinegrow(config)
}
