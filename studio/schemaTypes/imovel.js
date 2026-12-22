import {defineType, defineField} from 'sanity'

const nomesTipo = {
  casa: 'Casa',
  apartamento: 'Apartamento',
  lote: 'Lote',
  comercial: 'Sala comercial',
}

export default defineType({
  name: 'imovel',
  title: 'Imóvel',
  type: 'document',
  fields: [
    defineField({
      name: 'tipo',
      title: 'Tipo',
      type: 'string',
      options: {
        list: [
          {title: 'Casa', value: 'casa'},
          {title: 'Apartamento', value: 'apartamento'},
          {title: 'Lote', value: 'lote'},
          {title: 'Sala comercial', value: 'comercial'},
        ],
        layout: 'radio',
      },
      validation: (regra) => regra.required(),
    }),
    defineField({
      name: 'finalidade',
      title: 'Venda ou aluguel?',
      type: 'string',
      options: {
        list: [
          {title: 'Venda', value: 'venda'},
          {title: 'Aluguel', value: 'aluguel'},
        ],
        layout: 'radio',
      },
      validation: (regra) => regra.required(),
    }),
    defineField({
      name: 'cidade',
      title: 'Cidade',
      type: 'string',
      options: {
        list: ['Valparaíso de Goiás', 'Cidade Ocidental', 'Águas Lindas de Goiás', 'Santa Maria'],
      },
      validation: (regra) => regra.required(),
    }),
    defineField({
      name: 'bairro',
      title: 'Bairro',
      type: 'string',
      validation: (regra) => regra.required(),
    }),
    defineField({
      name: 'preco',
      title: 'Preço',
      type: 'number',
      description: 'Só números, sem ponto. Ex.: 350000. Se for aluguel, coloque o valor por mês.',
      validation: (regra) => regra.required().positive(),
    }),
    defineField({name: 'quartos', title: 'Quartos', type: 'number'}),
    defineField({name: 'banheiros', title: 'Banheiros', type: 'number'}),
    defineField({name: 'vagas', title: 'Vagas de garagem', type: 'number'}),
    defineField({
      name: 'area',
      title: 'Área (m²)',
      type: 'number',
      validation: (regra) => regra.required(),
    }),
    defineField({name: 'descricao', title: 'Descrição', type: 'text', rows: 5}),
    defineField({
      name: 'fotos',
      title: 'Fotos',
      type: 'array',
      of: [{type: 'image', options: {hotspot: true}}],
      description: 'A primeira foto é a principal. Arraste para mudar a ordem.',
      validation: (regra) => regra.min(1).error('Coloque pelo menos uma foto.'),
    }),
    defineField({
      name: 'destaque',
      title: 'Mostrar na página inicial?',
      type: 'boolean',
      initialValue: false,
    }),
  ],
  preview: {
    select: {tipo: 'tipo', bairro: 'bairro', cidade: 'cidade', media: 'fotos.0'},
    prepare({tipo, bairro, cidade, media}) {
      return {
        title: `${nomesTipo[tipo] || 'Imóvel'} em ${bairro || '...'}`,
        subtitle: cidade,
        media,
      }
    },
  },
})
