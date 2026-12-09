'use client'

import React from 'react'

interface MarkdownContentProps {
  content: string
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  // Parse markdown lines and blocks (including tables, headers, lists, code, bold)
  const lines = content.split('\n')
  const elements: React.ReactNode[] = []
  let tableRows: string[] = []
  let inTable = false
  let inCodeBlock = false
  let codeBlockLines: string[] = []

  const flushTable = (key: string) => {
    if (tableRows.length === 0) return null

    // Extract table rows
    const parsedRows = tableRows
      .filter((r) => !r.trim().match(/^\|?(\s*:?-+:?\s*\|?)+$/)) // filter separator rows
      .map((r) =>
        r
          .split('|')
          .slice(1, -1)
          .map((cell) => cell.trim())
      )

    if (parsedRows.length === 0) return null

    const header = parsedRows[0]
    const body = parsedRows.slice(1)

    tableRows = []
    inTable = false

    return (
      <div key={key} className="my-2.5 overflow-x-auto rounded-lg border border-border/70 bg-[#070c17]">
        <table className="w-full text-xs text-left">
          {header && (
            <thead className="bg-[#0e1726] text-primary font-bold border-b border-border/60">
              <tr>
                {header.map((col, idx) => (
                  <th key={idx} className="px-3 py-2 font-semibold">
                    {formatInlineMarkdown(col)}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody className="divide-y divide-border/40 font-sans">
            {body.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-card/40 transition-colors">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="px-3 py-1.5 text-foreground/90">
                    {formatInlineMarkdown(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  const flushCode = (key: string) => {
    if (codeBlockLines.length === 0) return null
    const code = codeBlockLines.join('\n')
    codeBlockLines = []
    inCodeBlock = false
    return (
      <pre
        key={key}
        className="my-2 p-3 rounded-lg bg-[#050811] border border-border/80 text-[11px] font-mono text-primary overflow-x-auto"
      >
        <code>{code}</code>
      </pre>
    )
  }

  lines.forEach((line, idx) => {
    const trimmed = line.trim()

    // Code block toggle
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        elements.push(flushCode(`code-${idx}`))
      } else {
        if (inTable) elements.push(flushTable(`tbl-${idx}`))
        inCodeBlock = true
      }
      return
    }

    if (inCodeBlock) {
      codeBlockLines.push(line)
      return
    }

    // Table row detection
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      inTable = true
      tableRows.push(trimmed)
      return
    } else if (inTable) {
      elements.push(flushTable(`tbl-${idx}`))
    }

    // Empty line
    if (!trimmed) {
      elements.push(<div key={`sp-${idx}`} className="h-1.5" />)
      return
    }

    // Headers
    if (trimmed.startsWith('### ')) {
      elements.push(
        <h4 key={`h3-${idx}`} className="text-sm font-bold text-white mt-3 mb-1 flex items-center gap-1.5">
          {formatInlineMarkdown(trimmed.replace('### ', ''))}
        </h4>
      )
      return
    }

    if (trimmed.startsWith('#### ')) {
      elements.push(
        <h5 key={`h4-${idx}`} className="text-xs font-bold text-primary mt-2.5 mb-1 uppercase tracking-wider">
          {formatInlineMarkdown(trimmed.replace('#### ', ''))}
        </h5>
      )
      return
    }

    if (trimmed.startsWith('## ')) {
      elements.push(
        <h3 key={`h2-${idx}`} className="text-base font-extrabold text-white mt-3 mb-1.5">
          {formatInlineMarkdown(trimmed.replace('## ', ''))}
        </h3>
      )
      return
    }

    // Horizontal Rule
    if (trimmed === '---' || trimmed === '***') {
      elements.push(<hr key={`hr-${idx}`} className="my-2.5 border-border/50" />)
      return
    }

    // Bullet List
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      elements.push(
        <div key={`li-${idx}`} className="flex items-start gap-2 text-xs text-foreground/90 pl-1 py-0.5 leading-relaxed">
          <span className="text-primary font-bold flex-shrink-0 mt-0.5">•</span>
          <span>{formatInlineMarkdown(trimmed.slice(2))}</span>
        </div>
      )
      return
    }

    // Numbered list
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/)
    if (numMatch) {
      elements.push(
        <div key={`num-${idx}`} className="flex items-start gap-2 text-xs text-foreground/90 pl-1 py-0.5 leading-relaxed">
          <span className="font-mono text-primary font-bold flex-shrink-0 text-[11px] mt-0.5">{numMatch[1]}.</span>
          <span>{formatInlineMarkdown(numMatch[2])}</span>
        </div>
      )
      return
    }

    // Regular paragraph
    elements.push(
      <p key={`p-${idx}`} className="text-xs text-foreground/90 py-0.5 leading-relaxed">
        {formatInlineMarkdown(line)}
      </p>
    )
  })

  if (inTable) elements.push(flushTable('tbl-end'))
  if (inCodeBlock) elements.push(flushCode('code-end'))

  return <div className="space-y-1">{elements}</div>
}

function formatInlineMarkdown(text: string): React.ReactNode {
  // Handle bold, italic, inline code, and links
  const parts: React.ReactNode[] = []
  let remaining = text

  // Replace bold **text**
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g
  let lastIdx = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.substring(lastIdx, match.index))
    }

    const token = match[0]
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={match.index} className="font-bold text-white">
          {token.slice(2, -2)}
        </strong>
      )
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code key={match.index} className="px-1.5 py-0.5 rounded bg-background/80 border border-border/60 text-primary font-mono text-[11px]">
          {token.slice(1, -1)}
        </code>
      )
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={match.index} className="italic text-foreground/90">
          {token.slice(1, -1)}
        </em>
      )
    } else if (token.startsWith('[') && token.includes('](')) {
      const linkText = token.substring(1, token.indexOf(']('))
      const linkUrl = token.substring(token.indexOf('](') + 2, token.length - 1)
      parts.push(
        <a key={match.index} href={linkUrl} target="_blank" rel="noreferrer" className="text-primary underline hover:text-accent">
          {linkText}
        </a>
      )
    }

    lastIdx = regex.lastIndex
  }

  if (lastIdx < text.length) {
    parts.push(text.substring(lastIdx))
  }

  return parts.length > 0 ? parts : text
}
