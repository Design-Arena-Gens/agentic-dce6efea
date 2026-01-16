'use client'

import { useState } from 'react'
import VSTConverter from './components/VSTConverter'

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2 text-center">VST to NKS Converter</h1>
        <p className="text-center text-gray-600 dark:text-gray-400 mb-8">
          Convert VST instrument files to Native Instruments NKS format
        </p>
        <VSTConverter />
      </div>
    </main>
  )
}
