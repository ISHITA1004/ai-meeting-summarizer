import React, { useState } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function App() {
  const [transcript, setTranscript] = useState('')
  const [prompt, setPrompt] = useState('Summarize in concise bullet points with Action Items and Decisions.')
  const [summary, setSummary] = useState('')
  const [emails, setEmails] = useState('')
  const [loading, setLoading] = useState(false)

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    setTranscript(text)
  }

  const generate = async () => {
    if (!transcript.trim()) return alert('Add transcript')
    setLoading(true)
    try {
      const res = await fetch(`${API}/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, prompt })
      })
      const data = await res.json()
      setSummary(data.summary || '')
    } catch (e) {
      alert('Failed to summarize: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  const sendEmail = async () => {
    const to = emails.split(',').map(s => s.trim()).filter(Boolean)
    if (!to.length) return alert('Enter at least one recipient')
    try {
      const res = await fetch(`${API}/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to, subject: 'Meeting Summary', body: summary })
      })
      const data = await res.json()
      if (data.sent) alert('Email sent')
      else alert('Email failed: ' + (data.error || 'Unknown'))
    } catch (e) {
      alert('Email error: ' + e.message)
    }
  }

  return (
    <div style={{ maxWidth: 880, margin: '24px auto', padding: 16, fontFamily: 'system-ui, sans-serif' }}>
      <h1>AI Meeting Summarizer</h1>

      <section style={{ marginTop: 16 }}>
        <label>Upload Transcript (.txt): </label>
        <input type="file" accept=".txt" onChange={handleFile} />
      </section>

      <section style={{ marginTop: 12 }}>
        <label>Or paste transcript:</label>
        <textarea
          value={transcript}
          onChange={e => setTranscript(e.target.value)}
          rows={10}
          style={{ width: '100%' }}
          placeholder="Paste transcript here"
        />
      </section>

      <section style={{ marginTop: 12 }}>
        <label>Custom Instruction:</label>
        <textarea
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          rows={3}
          style={{ width: '100%' }}
        />
      </section>

      <button onClick={generate} disabled={loading} style={{ marginTop: 12 }}>
        {loading ? 'Generating…' : 'Generate Summary'}
      </button>

      <section style={{ marginTop: 12 }}>
        <label>Editable Summary:</label>
        <textarea
          value={summary}
          onChange={e => setSummary(e.target.value)}
          rows={14}
          style={{ width: '100%' }}
        />
      </section>

      <section style={{ marginTop: 12 }}>
        <label>Share via Email (comma-separated):</label>
        <input
          value={emails}
          onChange={e => setEmails(e.target.value)}
          placeholder="alice@example.com, bob@example.com"
          style={{ width: '100%' }}
        />
        <button onClick={sendEmail} style={{ marginTop: 8 }}>Send</button>
      </section>

      <footer style={{ marginTop: 24, opacity: 0.7 }}>
        <small> AI-SUMMARIZER BY @ISHITA GUPTA </small>
      </footer>
    </div>
  )
}