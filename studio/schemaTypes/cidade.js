import {defineType, defineField} from 'sanity'

export default defineType({
  name: 'cidade',
  title: 'Cidade',
  type: 'document',
  fields: [
    defineField({
      name: 'nome',
      title: 'Nome da cidade',
      type: 'string',
      description: 'Ex.: Valparaíso de Goiás',
      validation: (regra) => regra.required(),
    }),
  ],
  preview: {
    select: {title: 'nome'},
  },
})
