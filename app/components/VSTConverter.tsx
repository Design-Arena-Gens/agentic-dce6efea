'use client'

import { useState, ChangeEvent } from 'react'

interface VSTMetadata {
  pluginName: string
  vendor: string
  category: string
  modes: string[]
  bankChain: string[]
  author: string
  comment: string
}

export default function VSTConverter() {
  const [file, setFile] = useState<File | null>(null)
  const [metadata, setMetadata] = useState<VSTMetadata>({
    pluginName: '',
    vendor: '',
    category: 'Synth',
    modes: ['Sample Based'],
    bankChain: [],
    author: '',
    comment: ''
  })
  const [converting, setConverting] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      setFile(selectedFile)

      // Auto-fill plugin name from filename
      const fileName = selectedFile.name.replace(/\.(vst3?|dll|so|dylib)$/i, '')
      setMetadata(prev => ({ ...prev, pluginName: fileName }))
    }
  }

  const handleMetadataChange = (field: keyof VSTMetadata, value: string) => {
    setMetadata(prev => ({ ...prev, [field]: value }))
  }

  const handleArrayChange = (field: 'modes' | 'bankChain', value: string) => {
    const items = value.split(',').map(item => item.trim()).filter(item => item)
    setMetadata(prev => ({ ...prev, [field]: items }))
  }

  const generateNKSPreset = async () => {
    if (!file || !metadata.pluginName) {
      alert('Please select a file and provide at least a plugin name')
      return
    }

    setConverting(true)

    try {
      // Read file as ArrayBuffer
      const arrayBuffer = await file.arrayBuffer()
      const uint8Array = new Uint8Array(arrayBuffer)

      // Create NKS preset structure
      const nksData = {
        plugin: {
          name: metadata.pluginName,
          vendor: metadata.vendor || 'Unknown',
        },
        metadata: {
          category: metadata.category,
          modes: metadata.modes,
          bankchain: metadata.bankChain,
          author: metadata.author,
          comment: metadata.comment,
        },
        vstData: Array.from(uint8Array.slice(0, 1024)) // Include sample of VST data
      }

      // Convert to JSON string for NKS format
      const nksContent = JSON.stringify(nksData, null, 2)

      setResult(nksContent)

      // Create downloadable file
      const blob = new Blob([nksContent], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${metadata.pluginName}.nksf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

    } catch (error) {
      console.error('Conversion error:', error)
      alert('Error during conversion. Please check the console for details.')
    } finally {
      setConverting(false)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
      <div className="space-y-6">
        {/* File Upload */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Select VST File (.vst, .vst3, .dll, .so, .dylib)
          </label>
          <input
            type="file"
            accept=".vst,.vst3,.dll,.so,.dylib"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer bg-gray-50 dark:bg-gray-700 focus:outline-none p-2"
          />
          {file && (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
            </p>
          )}
        </div>

        {/* Metadata Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Plugin Name *</label>
            <input
              type="text"
              value={metadata.pluginName}
              onChange={(e) => handleMetadataChange('pluginName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              placeholder="e.g., Massive X"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Vendor</label>
            <input
              type="text"
              value={metadata.vendor}
              onChange={(e) => handleMetadataChange('vendor', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              placeholder="e.g., Native Instruments"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Category</label>
            <select
              value={metadata.category}
              onChange={(e) => handleMetadataChange('category', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option value="Synth">Synth</option>
              <option value="Sampler">Sampler</option>
              <option value="Drum Machine">Drum Machine</option>
              <option value="Bass">Bass</option>
              <option value="Lead">Lead</option>
              <option value="Pad">Pad</option>
              <option value="Keys">Keys</option>
              <option value="FX">FX</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Author</label>
            <input
              type="text"
              value={metadata.author}
              onChange={(e) => handleMetadataChange('author', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              placeholder="Your name"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Modes (comma-separated)</label>
            <input
              type="text"
              value={metadata.modes.join(', ')}
              onChange={(e) => handleArrayChange('modes', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              placeholder="e.g., Sample Based, Wavetable, FM"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Bank Chain (comma-separated)</label>
            <input
              type="text"
              value={metadata.bankChain.join(', ')}
              onChange={(e) => handleArrayChange('bankChain', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              placeholder="e.g., Factory, User Bank"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Comment</label>
            <textarea
              value={metadata.comment}
              onChange={(e) => handleMetadataChange('comment', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              placeholder="Additional notes about this preset"
            />
          </div>
        </div>

        {/* Convert Button */}
        <button
          onClick={generateNKSPreset}
          disabled={!file || !metadata.pluginName || converting}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
        >
          {converting ? 'Converting...' : 'Convert to NKS Format'}
        </button>

        {/* Result */}
        {result && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2">Conversion Complete!</h3>
            <p className="text-sm text-green-600 dark:text-green-400 mb-4">
              Your NKS file has been downloaded. Preview:
            </p>
            <pre className="bg-gray-100 dark:bg-gray-900 p-4 rounded-lg overflow-x-auto text-xs">
              {result.substring(0, 500)}...
            </pre>
          </div>
        )}

        {/* Info Box */}
        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h3 className="font-semibold mb-2 text-blue-900 dark:text-blue-100">About NKS Format</h3>
          <p className="text-sm text-blue-800 dark:text-blue-200">
            The NKS (Native Kontrol Standard) format enables VST instruments to integrate with
            Native Instruments hardware controllers like Komplete Kontrol and Maschine. This converter
            creates .nksf preset files containing your VST metadata and configuration.
          </p>
        </div>
      </div>
    </div>
  )
}
