'use client'

import { useState, useCallback, useRef, useMemo } from 'react'
import Footer from '@/components/Footer'

// ── Types ──────────────────────────────────────────────────────────
type InfoRow   = { id: string; key: string; value: string }
type Section   = { id: string; title: string; level: 2 | 3 | 4; content: string }
type ExtLink   = { id: string; title: string; url: string }
type RefItem   = { id: string; text: string }
type Theme     = 'classic' | 'minimal' | 'dark'
type EditorTab = 'info' | 'sections' | 'links' | 'style'
type Format    = 'html' | 'md' | 'json' | 'jsx' | 'tsx'

function uid() { return Math.random().toString(36).slice(2, 8) }

// ── Theme tokens ───────────────────────────────────────────────────
type Tokens = {
  pageBg: string; contentBg: string; text: string; muted: string; head: string
  link: string; linkVisited: string; border: string
  ibBg: string; ibHead: string; ibRowBorder: string
  tocBg: string; tocBorder: string
}

function tokens(theme: Theme): Tokens {
  if (theme === 'dark') return {
    pageBg: '#1a1a1a', contentBg: '#1e1e1e', text: '#e0e0d8', muted: '#9a9a9a',
    head: '#f0f0e8', link: '#6699cc', linkVisited: '#a0b8d8',
    border: '#3f3f3f', ibBg: '#252525', ibHead: '#3a3a3a', ibRowBorder: '#383838',
    tocBg: '#222', tocBorder: '#3f3f3f',
  }
  if (theme === 'minimal') return {
    pageBg: '#fff', contentBg: '#fff', text: '#333', muted: '#767676',
    head: '#111', link: '#2a5da8', linkVisited: '#6b4516',
    border: '#ddd', ibBg: '#fafafa', ibHead: '#e8e8e8', ibRowBorder: '#e4e4e4',
    tocBg: '#fafafa', tocBorder: '#ddd',
  }
  // classic — matches Wikipedia Vector skin exactly
  return {
    pageBg: '#f8f9fa', contentBg: '#fff', text: '#202122', muted: '#54595d',
    head: '#000', link: '#3366cc', linkVisited: '#6b4516',
    border: '#a2a9b1', ibBg: '#f8f9fa', ibHead: '#cee0f2', ibRowBorder: '#eaecf0',
    tocBg: '#f8f9fa', tocBorder: '#a2a9b1',
  }
}

// ── Theme CSS ──────────────────────────────────────────────────────
function getCSS(theme: Theme): string {
  const t = tokens(theme)
  // Heading font: Linux Libertine (Wikipedia's font) → Georgia fallback
  const serifStack = "'Linux Libertine','Linux Libertine O',Georgia,'Times New Roman',serif"
  const sansStack  = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif"

  return `
*{box-sizing:border-box;margin:0;padding:0}
html{background:${t.pageBg}}
body{
  background:${t.contentBg};
  color:${t.text};
  font-family:${sansStack};
  font-size:14px;
  line-height:1.6;
  max-width:960px;
  margin:0 auto;
  padding:16px 24px 48px;
  ${theme === 'classic' ? 'border-left:1px solid #a2a9b1;border-right:1px solid #a2a9b1;min-height:100vh;' : ''}
}

/* ── Title ── */
h1.firstHeading{
  font-family:${serifStack};
  font-size:1.95em;
  font-weight:normal;
  border-bottom:1px solid ${t.border};
  padding-bottom:3px;
  margin-bottom:4px;
  color:${t.head};
  line-height:1.3;
}
.shortdescription{
  font-size:.85em;
  color:${t.muted};
  margin-bottom:14px;
  font-style:italic;
  font-family:${sansStack};
}

/* ── Headings ── */
h2{
  font-family:${serifStack};
  font-size:1.5em;
  font-weight:normal;
  border-bottom:1px solid ${t.border};
  margin:1.6em 0 .5em;
  color:${t.head};
  padding-bottom:2px;
  overflow:hidden;
}
h3{font-size:1.2em;font-weight:bold;margin:1.3em 0 .4em;color:${t.head}}
h4{font-size:1em;font-weight:bold;margin:1.1em 0 .3em;color:${t.head}}

p{margin-bottom:.8em}

a{color:${t.link};text-decoration:none}
a:hover{text-decoration:underline}
a:visited{color:${t.linkVisited}}

sup.reference{font-size:.75em;line-height:1;vertical-align:super}
sup.reference a{color:${t.link}}
sup.reference a:visited{color:${t.link}}

/* ── Infobox ── */
table.infobox{
  float:right;
  clear:right;
  margin:0 0 1em 1.6em;
  border:1px solid ${t.border};
  background:${t.ibBg};
  font-size:.875em;
  width:22em;
  border-spacing:0;
  border-collapse:collapse;
  font-family:${sansStack};
  line-height:1.5;
}
.infobox-above{
  background:${t.ibHead};
  text-align:center;
  font-weight:bold;
  font-size:1.05em;
  padding:6px 4px;
  border-bottom:1px solid ${t.border};
}
.infobox-image td{
  text-align:center;
  padding:8px 4px 2px;
  border:0;
}
.infobox-image img{max-width:200px;max-height:280px;display:block;margin:0 auto}
.infobox-caption td{
  text-align:center;
  font-size:.85em;
  color:${t.muted};
  padding:2px 6px 8px;
  font-style:italic;
  border:0;
}
.infobox-data th{
  font-weight:bold;
  text-align:left;
  padding:2px 6px;
  vertical-align:top;
  white-space:nowrap;
  border-top:1px solid ${t.ibRowBorder};
  width:40%;
  color:${t.head};
  background:transparent;
}
.infobox-data td{
  padding:2px 6px;
  vertical-align:top;
  border-top:1px solid ${t.ibRowBorder};
}

/* ── TOC ── */
#toc{
  background:${t.tocBg};
  border:1px solid ${t.tocBorder};
  padding:10px 18px 14px;
  display:inline-block;
  margin-bottom:1.2em;
  min-width:190px;
  font-family:${sansStack};
  font-size:.9em;
  line-height:1.5;
}
.toctitle{
  font-weight:bold;
  text-align:center;
  margin-bottom:5px;
  font-size:1em;
}
#toc ul{margin:0 0 0 1.4em;padding:0;list-style:none}
#toc li{margin:2px 0}
#toc li.toclevel-2{margin-left:1.2em}
#toc li.toclevel-3{margin-left:2.4em}
#toc a{color:${t.link}}
.tocnumber{color:${t.muted};margin-right:3px}

/* ── Lead clearfix ── */
.mw-parser-output::after{content:'';display:table;clear:both}

/* ── References ── */
#references ol.references{
  font-size:.875em;
  padding-left:2em;
  margin-top:.3em;
}
#references li{
  margin-bottom:4px;
  color:${t.muted};
  padding-top:1px;
}
#references li:target{
  background:${theme === 'dark' ? '#2a3a2a' : '#def'};
  padding:2px 4px;
}

/* ── External links ── */
#external-links ul{
  list-style:disc;
  padding-left:1.6em;
  margin-top:.3em;
}
#external-links li{margin:3px 0}

/* ── Responsive ── */
@media(max-width:600px){
  table.infobox{float:none;width:100%;margin:0 0 1em;display:block}
}
  `.trim()
}

// ── Markup parser ──────────────────────────────────────────────────
function parseText(s: string): string {
  if (!s.trim()) return ''
  return s
    .replace(/\[(\d+)\]/g, '<sup class="reference"><a href="#cite-note-$1">[$1]</a></sup>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>')
    .split(/\n\n+/)
    .map(p => p.trim() ? `<p>${p.replace(/\n/g, '<br>')}</p>` : '')
    .join('')
}

// ── HTML generator ─────────────────────────────────────────────────
function buildHTML(
  name: string, subtitle: string, lead: string,
  rows: InfoRow[], img: string | null, imgCaption: string,
  sections: Section[], refs: RefItem[], links: ExtLink[],
  theme: Theme,
): string {
  const filledRows = rows.filter(r => r.key && r.value)
  const hasInfobox = !!(img || filledRows.length > 0)

  // Wikipedia-style infobox as a real <table>
  const infoboxHTML = hasInfobox ? `
<table class="infobox vcard">
<tbody>
  <tr><th colspan="2" class="infobox-above">${name || 'Subject'}</th></tr>
  ${img ? `<tr class="infobox-image"><td colspan="2"><img src="${img}" alt="${name}"></td></tr>` : ''}
  ${imgCaption ? `<tr class="infobox-caption"><td colspan="2">${imgCaption}</td></tr>` : ''}
  ${filledRows.map(r =>
    `<tr class="infobox-data"><th scope="row">${r.key}</th><td>${r.value}</td></tr>`
  ).join('\n  ')}
</tbody>
</table>` : ''

  // Only render sections that have content
  const activeSections = sections.filter(s => s.title && s.content.trim())

  // Wikipedia-style TOC with tocnumber spans
  const tocSections = activeSections
  let h2Counter = 0
  const tocHTML = tocSections.length >= 2 ? `
<div id="toc">
  <div class="toctitle">Contents</div>
  <ul>${tocSections.map(s => {
    if (s.level === 2) h2Counter++
    const num = s.level === 2 ? `${h2Counter}` : `${h2Counter}.${tocSections.filter((x, xi) => x.level === 3 && tocSections.indexOf(s) > xi).length + 1}`
    return `
    <li class="toclevel-${s.level - 1}">
      <a href="#${s.id}"><span class="tocnumber">${num}</span><span class="toctext">${s.title}</span></a>
    </li>`
  }).join('')}
  </ul>
</div>` : ''

  // Section headings with proper Wikipedia span ids
  const sectionsHTML = activeSections.map(s => {
    const tag = s.level === 2 ? 'h2' : s.level === 3 ? 'h3' : 'h4'
    return `
<div class="mw-heading mw-heading${s.level}" id="${s.id}">
  <${tag}><span id="${s.id}-span">${s.title || 'Untitled'}</span></${tag}>
</div>
${parseText(s.content)}`
  }).join('\n')

  const activeRefs = refs.filter(r => r.text)
  const refsHTML = activeRefs.length ? `
<div class="mw-heading mw-heading2" id="references">
  <h2><span>References</span></h2>
</div>
<div id="references">
  <ol class="references">${activeRefs.map((r, i) =>
    `<li id="cite-note-${i + 1}"><span class="mw-cite-backlink"><a href="#cite-ref-${i + 1}">↑</a></span> ${r.text}</li>`
  ).join('')}</ol>
</div>` : ''

  const activeLinks = links.filter(l => l.url || l.title)
  const linksHTML = activeLinks.length ? `
<div class="mw-heading mw-heading2" id="external-links">
  <h2><span>External links</span></h2>
</div>
<div id="external-links">
  <ul>${activeLinks.map(l =>
    `<li><a class="external text" href="${l.url}" rel="noopener noreferrer" target="_blank">${l.title || l.url}</a></li>`
  ).join('')}</ul>
</div>` : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${name || 'Biography'} — Encyclopedia</title>
  <style>${getCSS(theme)}</style>
</head>
<body>
<h1 class="firstHeading"><span class="mw-page-title-main">${name || 'Your Name'}</span></h1>
${subtitle ? `<div class="shortdescription">${subtitle}</div>` : ''}
<div class="mw-parser-output">
  ${infoboxHTML}
  ${tocHTML}
  ${parseText(lead)}
  ${sectionsHTML}
  ${refsHTML}
  ${linksHTML}
</div>
</body>
</html>`
}

// ── Alternative format generators ─────────────────────────────────
function buildMarkdown(
  name: string, subtitle: string, lead: string,
  rows: InfoRow[], sections: Section[], refs: RefItem[], links: ExtLink[],
): string {
  const filledRows = rows.filter(r => r.key && r.value)
  const infoLines = filledRows.map(r => `| **${r.key}** | ${r.value.replace(/\n/g, ', ')} |`)
  const infoTable = infoLines.length
    ? `| | |\n|---|---|\n${infoLines.join('\n')}\n\n`
    : ''

  const toMd = (s: string) => s
    .replace(/\[(\d+)\]/g, '[^$1]')
    .replace(/\*\*(.+?)\*\*/g, '**$1**')
    .replace(/\*(.+?)\*/g, '*$1*')

  const sectionsMd = sections
    .filter(s => s.title && s.content.trim())
    .map(s => {
      const hashes = '#'.repeat(s.level)
      return `${hashes} ${s.title}\n\n${toMd(s.content)}`
    }).join('\n\n')

  const activeRefs = refs.filter(r => r.text)
  const refsMd = activeRefs.length
    ? `## References\n\n${activeRefs.map((r, i) => `[^${i + 1}]: ${r.text}`).join('\n')}`
    : ''

  const activeLinks = links.filter(l => l.url || l.title)
  const linksMd = activeLinks.length
    ? `## External links\n\n${activeLinks.map(l => `- [${l.title || l.url}](${l.url})`).join('\n')}`
    : ''

  return [
    `# ${name || 'Name'}`,
    subtitle ? `*${subtitle}*` : '',
    infoTable,
    toMd(lead),
    sectionsMd,
    refsMd,
    linksMd,
  ].filter(Boolean).join('\n\n')
}

function buildJSON(
  name: string, subtitle: string, lead: string,
  rows: InfoRow[], sections: Section[], refs: RefItem[], links: ExtLink[],
): string {
  return JSON.stringify({
    name,
    subtitle,
    lead,
    infobox: rows.filter(r => r.key && r.value).map(({ key, value }) => ({ key, value })),
    sections: sections.filter(s => s.title).map(({ title, level, content }) => ({ title, level, content })),
    references: refs.filter(r => r.text).map(r => r.text),
    externalLinks: links.filter(l => l.url || l.title).map(({ title, url }) => ({ title, url })),
  }, null, 2)
}

function buildJSX(
  name: string, subtitle: string, lead: string,
  rows: InfoRow[], img: string | null, imgCaption: string,
  sections: Section[], refs: RefItem[], links: ExtLink[],
  isTs: boolean,
): string {
  const filledRows = rows.filter(r => r.key && r.value)
  const activeSections = sections.filter(s => s.title && s.content.trim())
  const activeRefs = refs.filter(r => r.text)
  const activeLinks = links.filter(l => l.url || l.title)
  const slug = (s: string) => s.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

  const lines: string[] = [
    isTs ? `'use client'\n` : '',
    `export default function Biography()${isTs ? ': JSX.Element' : ''} {`,
    `  return (`,
    `    <article style={{ fontFamily: "Georgia, serif", maxWidth: 960, margin: "0 auto", padding: "20px 24px", color: "#202122" }}>`,
    `      <h1 style={{ fontWeight: "normal", fontSize: "1.95em", borderBottom: "1px solid #a2a9b1", paddingBottom: 3, marginBottom: 4, fontFamily: "'Linux Libertine', Georgia, serif" }}>`,
    `        ${name || 'Name'}`,
    `      </h1>`,
    subtitle ? `      <p style={{ fontSize: ".85em", color: "#54595d", marginBottom: 14, fontStyle: "italic", fontFamily: "sans-serif" }}>${subtitle}</p>` : '',
    filledRows.length > 0 ? [
      `      <table style={{ float: "right", clear: "right", margin: "0 0 1em 1.6em", border: "1px solid #a2a9b1", background: "#f8f9fa", fontSize: ".875em", width: "22em", borderCollapse: "collapse", fontFamily: "sans-serif" }}>`,
      `        <tbody>`,
      `          <tr><th colSpan={2} style={{ background: "#cee0f2", textAlign: "center", fontWeight: "bold", padding: "6px 4px", borderBottom: "1px solid #a2a9b1" }}>${name}</th></tr>`,
      img ? `          <tr><td colSpan={2} style={{ textAlign: "center", padding: "8px 4px 2px" }}><img src="${img}" alt="${name}" style={{ maxWidth: 200, maxHeight: 280 }} /></td></tr>` : '',
      imgCaption ? `          <tr><td colSpan={2} style={{ textAlign: "center", fontSize: ".85em", color: "#54595d", padding: "2px 6px 8px", fontStyle: "italic" }}>${imgCaption}</td></tr>` : '',
      ...filledRows.map(r =>
        `          <tr><th scope="row" style={{ fontWeight: "bold", padding: "2px 6px", borderTop: "1px solid #eaecf0", width: "40%", textAlign: "left", verticalAlign: "top" }}>${r.key}</th><td style={{ padding: "2px 6px", borderTop: "1px solid #eaecf0", verticalAlign: "top" }}>${r.value.replace(/\n/g, '<br />')}</td></tr>`
      ),
      `        </tbody>`,
      `      </table>`,
    ].filter(Boolean).join('\n') : '',
    `      <div style={{ overflow: "hidden" }}>`,
    `        <p style={{ marginBottom: ".8em" }}>${lead.replace(/\n\n/g, '</p><p style={{ marginBottom: ".8em" }}>').replace(/\n/g, ' ')}</p>`,
    `      </div>`,
    ...activeSections.map(s => {
      const tag = s.level === 2 ? 'h2' : s.level === 3 ? 'h3' : 'h4'
      const style = s.level === 2
        ? `{{ fontFamily: "'Linux Libertine', Georgia, serif", fontWeight: "normal", fontSize: "1.5em", borderBottom: "1px solid #a2a9b1", margin: "1.6em 0 .5em", paddingBottom: 2 }}`
        : `{{ fontWeight: "bold", fontSize: s.level === 3 ? "1.2em" : "1em", margin: "1.3em 0 .4em" }}`
      return [
        `      <${tag} id="${slug(s.title)}" style={${style}}>${s.title}</${tag}>`,
        `      <p style={{ marginBottom: ".8em" }}>${s.content.replace(/\n\n/g, '</p><p style={{ marginBottom: ".8em" }}>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, ' ')}</p>`,
      ].join('\n')
    }),
    activeRefs.length > 0 ? [
      `      <h2 style={{ fontFamily: "'Linux Libertine', Georgia, serif", fontWeight: "normal", fontSize: "1.5em", borderBottom: "1px solid #a2a9b1", margin: "1.6em 0 .5em", paddingBottom: 2 }}>References</h2>`,
      `      <ol style={{ fontSize: ".875em", paddingLeft: "2em" }}>`,
      ...activeRefs.map(r => `        <li style={{ marginBottom: 4, color: "#54595d" }}>${r.text}</li>`),
      `      </ol>`,
    ].join('\n') : '',
    activeLinks.length > 0 ? [
      `      <h2 style={{ fontFamily: "'Linux Libertine', Georgia, serif", fontWeight: "normal", fontSize: "1.5em", borderBottom: "1px solid #a2a9b1", margin: "1.6em 0 .5em", paddingBottom: 2 }}>External links</h2>`,
      `      <ul style={{ listStyle: "disc", paddingLeft: "1.6em" }}>`,
      ...activeLinks.map(l => `        <li><a href="${l.url}" style={{ color: "#3366cc" }}>${l.title || l.url}</a></li>`),
      `      </ul>`,
    ].join('\n') : '',
    `    </article>`,
    `  )`,
    `}`,
  ]

  return lines.filter(l => l !== '').join('\n')
}

// ── Shared style tokens ────────────────────────────────────────────
const inp  = 'w-full border border-sand rounded-[3px] px-3 py-2 font-cormorant text-[16px] text-deep-brown bg-white focus:outline-none focus:border-terracotta transition-colors'
const lbl  = 'font-jost text-[9px] tracking-[0.25em] uppercase text-text-light mb-1.5 block'
const bsm  = 'font-jost text-[9px] tracking-[0.18em] uppercase text-mid-brown border border-sand px-2.5 py-1 rounded-[2px] hover:border-terracotta hover:text-terracotta transition-colors bg-transparent cursor-pointer'
const bdng = 'font-jost text-[9px] tracking-[0.18em] uppercase text-text-light border border-sand px-2.5 py-1 rounded-[2px] hover:border-red-400 hover:text-red-500 transition-colors bg-transparent cursor-pointer shrink-0'

// ── Component ──────────────────────────────────────────────────────
export default function WikiBioBuilderPage() {
  const [name,        setName]       = useState('Azmath')
  const [subtitle,    setSubtitle]   = useState('Hardware engineer and creative technologist')
  const [lead,        setLead]       = useState(
    'Azmath is a hardware engineer and creative technologist based in San Francisco. They build games and interactive art using open-source data, working at the intersection of hardware and software.\n\nBorn and raised in Bangalore, they later studied Computer Architecture at the Polytechnic University of Catalonia in Barcelona.'
  )
  const [rows,        setRows]       = useState<InfoRow[]>([
    { id: uid(), key: 'Born',           value: 'June 4, 1975\nLos Angeles, California, U.S.' },
    { id: uid(), key: 'Birth name',     value: '' },
    { id: uid(), key: 'Citizenship',    value: 'American' },
    { id: uid(), key: 'Alma mater',     value: '' },
    { id: uid(), key: 'Occupation(s)',  value: 'Engineer · Researcher' },
    { id: uid(), key: 'Years active',   value: '2005–present' },
    { id: uid(), key: 'Known for',      value: '' },
    { id: uid(), key: 'Employer',       value: '' },
    { id: uid(), key: 'Spouse(s)',      value: '' },
    { id: uid(), key: 'Children',       value: '' },
    { id: uid(), key: 'Parents',        value: '' },
    { id: uid(), key: 'Awards',         value: '' },
    { id: uid(), key: 'Website',        value: '' },
  ])
  const [profileImg,  setProfileImg] = useState<string | null>(null)
  const [imgCaption,  setImgCaption] = useState('')
  const [sections,    setSections]   = useState<Section[]>([
    { id: uid(), title: 'Early life and background', level: 2, content: '' },
    { id: uid(), title: 'Career',                    level: 2, content: '' },
    { id: uid(), title: 'Personal life',             level: 2, content: '' },
  ])
  const [refs,        setRefs]       = useState<RefItem[]>([
    { id: uid(), text: '' },
  ])
  const [links,       setLinks]      = useState<ExtLink[]>([
    { id: uid(), title: 'Website', url: 'https://azoodle.com' },
    { id: uid(), title: 'GitHub',  url: '' },
  ])
  const [theme,       setTheme]      = useState<Theme>('classic')
  const [format,      setFormat]     = useState<Format>('html')
  const [activeTab,   setActiveTab]  = useState<EditorTab>('info')
  const [openSection, setOpenSection] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const html = useMemo(
    () => buildHTML(name, subtitle, lead, rows, profileImg, imgCaption, sections, refs, links, theme),
    [name, subtitle, lead, rows, profileImg, imgCaption, sections, refs, links, theme],
  )

  const download = useCallback(() => {
    const slug = (name || 'biography').toLowerCase().replace(/\s+/g, '-')
    let content = ''
    let ext = format
    let mime = 'text/plain'

    if (format === 'html') {
      content = html; mime = 'text/html'
    } else if (format === 'md') {
      content = buildMarkdown(name, subtitle, lead, rows, sections, refs, links); mime = 'text/markdown'
    } else if (format === 'json') {
      content = buildJSON(name, subtitle, lead, rows, sections, refs, links); mime = 'application/json'
    } else if (format === 'jsx') {
      content = buildJSX(name, subtitle, lead, rows, profileImg, imgCaption, sections, refs, links, false); mime = 'text/javascript'
    } else if (format === 'tsx') {
      content = buildJSX(name, subtitle, lead, rows, profileImg, imgCaption, sections, refs, links, true); mime = 'text/typescript'
    }

    const blob = new Blob([content], { type: mime })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `${slug}.${ext}`
    a.click()
    URL.revokeObjectURL(url)
  }, [html, name, subtitle, lead, rows, profileImg, imgCaption, sections, refs, links, format])

  // ── Infobox helpers ──
  const addRow = () => setRows(r => [...r, { id: uid(), key: '', value: '' }])
  const delRow = (id: string) => setRows(r => r.filter(x => x.id !== id))
  const setRow = (id: string, k: 'key' | 'value', v: string) =>
    setRows(r => r.map(x => x.id === id ? { ...x, [k]: v } : x))

  // ── Section helpers ──
  const addSection = () => {
    const s: Section = { id: uid(), title: 'New Section', level: 2, content: '' }
    setSections(prev => [...prev, s])
    setOpenSection(s.id)
  }
  const delSection = (id: string) => {
    setSections(s => s.filter(x => x.id !== id))
    setOpenSection(null)
  }
  const moveSection = (id: string, dir: -1 | 1) =>
    setSections(prev => {
      const i = prev.findIndex(x => x.id === id)
      const ni = i + dir
      if (i < 0 || ni < 0 || ni >= prev.length) return prev
      const a = [...prev];
      [a[i], a[ni]] = [a[ni], a[i]]
      return a
    })
  const setSection = (id: string, k: keyof Section, v: string | number) =>
    setSections(s => s.map(x => x.id === id ? { ...x, [k]: v } : x))

  // ── Ref helpers ──
  const addRef = () => setRefs(r => [...r, { id: uid(), text: '' }])
  const delRef = (id: string) => setRefs(r => r.filter(x => x.id !== id))
  const setRef = (id: string, v: string) =>
    setRefs(r => r.map(x => x.id === id ? { ...x, text: v } : x))

  // ── Link helpers ──
  const addLink = () => setLinks(l => [...l, { id: uid(), title: '', url: '' }])
  const delLink = (id: string) => setLinks(l => l.filter(x => x.id !== id))
  const setLink = (id: string, k: 'title' | 'url', v: string) =>
    setLinks(l => l.map(x => x.id === id ? { ...x, [k]: v } : x))

  // ── Image upload ──
  const handleImg = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = e => setProfileImg(e.target?.result as string)
    reader.readAsDataURL(file)
  }, [])

  return (
    <>
      <div className="max-w-wide mx-auto px-4 md:px-10 py-16 md:py-20">

        {/* Header */}
        <div className="mb-10">
          <p className="font-jost text-[10px] tracking-[0.3em] uppercase text-terracotta mb-4">
            Tools / Bio Wiki Builder
          </p>
          <h1 className="font-playfair text-[clamp(32px,3.5vw,48px)] font-normal text-deep-brown leading-tight mb-4">
            Bio Wiki Builder
          </h1>
          <p className="font-cormorant font-light text-[19px] leading-[1.85] text-mid-brown max-w-[600px]">
            Build an encyclopedia-style personal page. Fill in the fields, arrange your sections,
            choose a theme. Download a standalone HTML file — host it anywhere, no account needed.
          </p>
        </div>

        <div className="flex flex-col xl:flex-row gap-8 items-start">

          {/* ── Editor panel ── */}
          <div className="xl:w-[420px] shrink-0 w-full">

            {/* Tabs */}
            <div className="flex border-b border-sand mb-6">
              {(['info', 'sections', 'links', 'style'] as EditorTab[]).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`font-jost text-[9px] tracking-[0.25em] uppercase px-4 py-2.5 border-b-2 -mb-px transition-colors bg-transparent cursor-pointer ${
                    activeTab === tab
                      ? 'border-terracotta text-terracotta'
                      : 'border-transparent text-text-light hover:text-mid-brown'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* ── INFO TAB ── */}
            {activeTab === 'info' && (
              <div className="space-y-5">
                <div>
                  <label className={lbl}>Name</label>
                  <input className={inp} value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
                </div>
                <div>
                  <label className={lbl}>Subtitle</label>
                  <input className={inp} value={subtitle} onChange={e => setSubtitle(e.target.value)} placeholder="Engineer, artist, researcher…" />
                </div>
                <div>
                  <label className={lbl}>Lead Paragraph</label>
                  <textarea
                    className={inp} rows={5} value={lead}
                    onChange={e => setLead(e.target.value)}
                    placeholder="Introduce yourself. Two blank lines = new paragraph."
                    style={{ resize: 'vertical' }}
                  />
                </div>

                {/* Profile image */}
                <div>
                  <label className={lbl}>Profile Image</label>
                  <div
                    className="border border-dashed border-sand rounded-[3px] p-5 text-center cursor-pointer hover:border-terracotta transition-colors"
                    style={{ background: 'rgba(255,255,255,0.5)' }}
                    onClick={() => fileRef.current?.click()}
                    onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleImg(f) }}
                    onDragOver={e => e.preventDefault()}
                  >
                    <input
                      ref={fileRef} type="file" accept="image/*" className="hidden"
                      onChange={e => { const f = e.target.files?.[0]; if (f) handleImg(f) }}
                    />
                    {profileImg
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={profileImg} alt="Preview" className="max-h-28 mx-auto object-cover rounded-[2px]" />
                      : <p className="font-jost text-[9px] tracking-[0.2em] uppercase text-text-light">Click or drop image</p>
                    }
                  </div>
                  {profileImg && (
                    <input className={`${inp} mt-2`} value={imgCaption} onChange={e => setImgCaption(e.target.value)} placeholder="Caption…" />
                  )}
                </div>

                {/* Infobox rows */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className={lbl} style={{ marginBottom: 0 }}>Infobox Fields</label>
                    <button className={bsm} onClick={addRow}>+ Add field</button>
                  </div>
                  <div className="space-y-2">
                    {rows.map(r => (
                      <div key={r.id} className="flex gap-2 items-center">
                        <input
                          className={`${inp} w-[38%]`} value={r.key}
                          onChange={e => setRow(r.id, 'key', e.target.value)} placeholder="Label"
                        />
                        <input
                          className={`${inp} flex-1`} value={r.value}
                          onChange={e => setRow(r.id, 'value', e.target.value)} placeholder="Value"
                        />
                        <button className={bdng} onClick={() => delRow(r.id)}>×</button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── SECTIONS TAB ── */}
            {activeTab === 'sections' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <p className="font-jost text-[9px] tracking-[0.2em] uppercase text-text-light">
                    {sections.length} section{sections.length !== 1 ? 's' : ''}
                  </p>
                  <button className={bsm} onClick={addSection}>+ Add section</button>
                </div>
                <div className="space-y-2">
                  {sections.map((s, i) => (
                    <div key={s.id} className="border border-sand rounded-[3px] overflow-hidden">
                      <div
                        className="flex items-center gap-2 px-3 py-2.5 cursor-pointer hover:bg-cream transition-colors"
                        style={{ background: openSection === s.id ? 'var(--cream)' : 'white' }}
                        onClick={() => setOpenSection(openSection === s.id ? null : s.id)}
                      >
                        <span className="flex flex-col gap-0.5 shrink-0">
                          <button
                            className={`${bsm} px-1.5 py-0.5 leading-none`}
                            onClick={e => { e.stopPropagation(); moveSection(s.id, -1) }}
                            disabled={i === 0}
                          >▲</button>
                          <button
                            className={`${bsm} px-1.5 py-0.5 leading-none`}
                            onClick={e => { e.stopPropagation(); moveSection(s.id, 1) }}
                            disabled={i === sections.length - 1}
                          >▼</button>
                        </span>
                        <span className="flex-1 font-jost text-[11px] text-mid-brown truncate">
                          {s.title || 'Untitled'}
                        </span>
                        <span className="font-jost text-[9px] text-text-light shrink-0 mr-1">h{s.level}</span>
                        <button className={bdng} onClick={e => { e.stopPropagation(); delSection(s.id) }}>×</button>
                      </div>

                      {openSection === s.id && (
                        <div className="px-3 pb-4 pt-3 bg-white space-y-3 border-t border-sand">
                          <div>
                            <label className={lbl}>Title</label>
                            <input
                              className={inp} value={s.title}
                              onChange={e => setSection(s.id, 'title', e.target.value)}
                            />
                          </div>
                          <div>
                            <label className={lbl}>Heading Level</label>
                            <select
                              className={inp} value={s.level}
                              onChange={e => setSection(s.id, 'level', parseInt(e.target.value) as 2 | 3 | 4)}
                            >
                              <option value={2}>h2 — Section</option>
                              <option value={3}>h3 — Subsection</option>
                              <option value={4}>h4 — Sub-subsection</option>
                            </select>
                          </div>
                          <div>
                            <label className={lbl}>Content — **bold** · *italic* · [1] for citations</label>
                            <textarea
                              className={inp} rows={7} value={s.content}
                              onChange={e => setSection(s.id, 'content', e.target.value)}
                              style={{ resize: 'vertical', fontFamily: 'monospace', fontSize: '13px' }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── LINKS TAB ── */}
            {activeTab === 'links' && (
              <div className="space-y-8">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className={lbl} style={{ marginBottom: 0 }}>External Links</label>
                    <button className={bsm} onClick={addLink}>+ Add</button>
                  </div>
                  <div className="space-y-2">
                    {links.map(l => (
                      <div key={l.id} className="flex gap-2">
                        <input
                          className={`${inp} w-[36%]`} value={l.title}
                          onChange={e => setLink(l.id, 'title', e.target.value)} placeholder="Label"
                        />
                        <input
                          className={`${inp} flex-1`} value={l.url}
                          onChange={e => setLink(l.id, 'url', e.target.value)} placeholder="https://…"
                        />
                        <button className={bdng} onClick={() => delLink(l.id)}>×</button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className={lbl} style={{ marginBottom: 0 }}>References</label>
                    <button className={bsm} onClick={addRef}>+ Add</button>
                  </div>
                  <p className="font-jost text-[9px] text-text-light mb-3">
                    Use [1], [2]… in section text to cite. They link here automatically.
                  </p>
                  <div className="space-y-2">
                    {refs.map((r, i) => (
                      <div key={r.id} className="flex gap-2 items-center">
                        <span className="font-jost text-[10px] text-text-light shrink-0 w-6 text-right">[{i + 1}]</span>
                        <input
                          className={`${inp} flex-1`} value={r.text}
                          onChange={e => setRef(r.id, e.target.value)}
                          placeholder="Author. Title. Year. URL…"
                        />
                        <button className={bdng} onClick={() => delRef(r.id)}>×</button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── STYLE TAB ── */}
            {activeTab === 'style' && (
              <div className="space-y-6">
                <div>
                  <label className={lbl}>Theme</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { key: 'classic' as Theme, label: 'Classic', bg: '#f8f9fa', text: '#202122' },
                        { key: 'minimal' as Theme, label: 'Minimal', bg: '#ffffff', text: '#333333' },
                        { key: 'dark'    as Theme, label: 'Dark',    bg: '#1a1a1a', text: '#e0e0d8' },
                      ]
                    ).map(t => (
                      <button
                        key={t.key}
                        onClick={() => setTheme(t.key)}
                        className={`py-4 rounded-[3px] font-jost text-[9px] tracking-[0.2em] uppercase border-2 transition-all cursor-pointer ${
                          theme === t.key ? 'border-terracotta' : 'border-sand hover:border-mid-brown'
                        }`}
                        style={{ background: t.bg, color: t.text }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-sand">
                  <p className="font-cormorant font-light text-[17px] leading-relaxed text-mid-brown">
                    The generated file includes all styles inline. No internet connection required to display it.
                  </p>
                </div>
              </div>
            )}

            {/* Download */}
            <div className="mt-8 pt-6 border-t border-sand space-y-3">
              <label className={lbl}>Export format</label>
              <div className="grid grid-cols-5 gap-1.5">
                {([ 'html', 'md', 'json', 'jsx', 'tsx' ] as Format[]).map(f => (
                  <button
                    key={f}
                    onClick={() => setFormat(f)}
                    className={`py-2 rounded-[3px] font-mono text-[10px] border transition-colors cursor-pointer ${
                      format === f
                        ? 'border-terracotta text-terracotta bg-cream'
                        : 'border-sand text-text-light bg-white hover:border-mid-brown hover:text-mid-brown'
                    }`}
                  >
                    .{f}
                  </button>
                ))}
              </div>
              <div className="font-jost text-[9px] text-text-light leading-relaxed">
                {format === 'html' && 'Standalone page with all styles inline. Open in any browser.'}
                {format === 'md'   && 'Markdown — paste into GitHub, Notion, or any blog platform.'}
                {format === 'json' && 'Structured data — import into other tools or store as a record.'}
                {format === 'jsx'  && 'React component with inline styles. Drop into any React project.'}
                {format === 'tsx'  && 'TypeScript React component. Drop into any Next.js / TS project.'}
              </div>
              <button
                onClick={download}
                className="w-full font-jost text-[10px] tracking-[0.3em] uppercase text-white py-3.5 px-6 rounded-[3px] transition-opacity hover:opacity-90 cursor-pointer"
                style={{ background: 'var(--terracotta)' }}
              >
                Download .{format} →
              </button>
            </div>
          </div>

          {/* ── Preview panel ── */}
          <div className="flex-1 min-w-0 w-full">
            <p className="font-jost text-[9px] tracking-[0.25em] uppercase text-text-light mb-2">
              Live Preview
            </p>
            <div
              className="rounded-[4px] overflow-hidden"
              style={{ border: '1px solid var(--sand)', height: '80vh', minHeight: '500px' }}
            >
              <iframe
                srcDoc={html}
                title="Biography preview"
                className="w-full h-full border-0"
              />
            </div>
          </div>

        </div>
      </div>
      <Footer />
    </>
  )
}
