import {defineConfig, buildLegacyTheme} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {ptBRLocale} from '@sanity/locale-pt-br'
import {schemaTypes} from './schemaTypes'

// Cores da marca no painel
const tema = buildLegacyTheme({
  '--brand-primary': '#14233C',
  '--default-button-primary-color': '#14233C',
  '--focus-color': '#C8A96A',
  '--main-navigation-color': '#14233C',
  '--main-navigation-color--inverted': '#F6F1EA',
})

export default defineConfig({
  name: 'default',
  title: 'Fátima Dantas Imóveis',
  theme: tema,

  projectId: '0db5eilz',
  dataset: 'production',

  plugins: [structureTool(), visionTool(), ptBRLocale()],

  schema: {
    types: schemaTypes,
  },
})
