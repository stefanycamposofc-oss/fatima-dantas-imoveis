import {defineType, defineField} from 'sanity'
import {HomeIcon} from '@sanity/icons/Home'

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
  icon: HomeIcon,

  // Abas da ficha
  groups: [
    {name: 'informacoes', title: 'Informações'},
    {name: 'detalhes', title: 'Detalhes'},
    {name: 'fotos', title: 'Fotos'},
  ],

  fields: [
    // ===== ABA: INFORMAÇÕES =====
    defineField({
      name: 'codigo',
      title: 'Código do imóvel',
      type: 'number',
      group: 'informacoes',
      description:
        'Preenchido sozinho. Aparece na mensagem do WhatsApp quando um cliente se interessa.',
      initialValue: async (props, context) => {
        const client = context.getClient({apiVersion: '2025-01-01'})
        const maior = await client.fetch(
          '*[_type == "imovel" && defined(codigo)] | order(codigo desc)[0].codigo',
        )
        return (maior || 100) + 1
      },
      validation: (regra) => regra.integer().positive(),
    }),
    defineField({
      name: 'tipo',
      title: 'Tipo',
      type: 'string',
      group: 'informacoes',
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
      group: 'informacoes',
      options: {
        list: [
          {title: 'Venda', value: 'venda'},
          {title: 'Aluguel', value: 'aluguel'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      validation: (regra) => regra.required(),
    }),
    defineField({
      name: 'cidade',
      title: 'Cidade',
      type: 'reference',
      to: [{type: 'cidade'}],
      group: 'informacoes',
      description:
        'Escolha na lista. Se a cidade não estiver lá, clique em "Criar" pra adicionar uma nova.',
      validation: (regra) => regra.required(),
    }),
    defineField({
      name: 'bairro',
      title: 'Bairro',
      type: 'string',
      group: 'informacoes',
      validation: (regra) => regra.required(),
    }),
    defineField({
      name: 'preco',
      title: 'Preço',
      type: 'number',
      group: 'informacoes',
      description: 'Só números, sem ponto. Ex.: 350000. Se for aluguel, coloque o valor por mês.',
      validation: (regra) => regra.required().positive(),
    }),
    defineField({
      name: 'destaque',
      title: 'Mostrar na página inicial?',
      type: 'boolean',
      group: 'informacoes',
      initialValue: false,
    }),

    // ===== ABA: DETALHES =====
    defineField({name: 'quartos', title: 'Quartos', type: 'number', group: 'detalhes'}),
    defineField({name: 'banheiros', title: 'Banheiros', type: 'number', group: 'detalhes'}),
    defineField({name: 'vagas', title: 'Vagas de garagem', type: 'number', group: 'detalhes'}),
    defineField({
      name: 'area',
      title: 'Área (m²)',
      type: 'number',
      group: 'detalhes',
      validation: (regra) => regra.required(),
    }),
    defineField({
      name: 'descricao',
      title: 'Descrição',
      type: 'text',
      rows: 5,
      group: 'detalhes',
      description: 'Conte como é o imóvel: cômodos, diferenciais, o que tem por perto.',
    }),

    // ===== ABA: FOTOS =====
    defineField({
      name: 'fotos',
      title: 'Fotos',
      type: 'array',
      group: 'fotos',
      of: [{type: 'image', options: {hotspot: true}}],
      options: {layout: 'grid'},
      description: 'A primeira foto é a principal. Arraste para mudar a ordem.',
      validation: (regra) => regra.min(1).error('Coloque pelo menos uma foto.'),
    }),
  ],

  preview: {
    select: {tipo: 'tipo', bairro: 'bairro', cidade: 'cidade.nome', media: 'fotos.0'},
    prepare({tipo, bairro, cidade, media}) {
      return {
        title: `${nomesTipo[tipo] || 'Imóvel'} em ${bairro || '...'}`,
        subtitle: cidade,
        media,
      }
    },
  },
})
