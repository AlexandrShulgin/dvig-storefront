import React from 'react'

interface JsonLdProps {
  data: Record<string, unknown>[]
}

const JsonLd: React.FC<JsonLdProps> = ({ data }) => {
  if (!data?.length) return null

  const graph = data.map(({ '@context': _context, ...node }) => node)
  const document = { '@context': 'https://schema.org', '@graph': graph }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(document).replace(/</g, '\\u003c') }}
    />
  )
}

export default JsonLd