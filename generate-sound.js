#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Generate a simple WAV file with a "faaahh" sound (descending tone)
function generateFaaahSound() {
  const sampleRate = 44100;
  const duration = 0.5; // 500ms
  const samples = sampleRate * duration;
  
  // Create WAV header
  const channels = 1;
  const bytesPerSample = 2;
  const byteRate = sampleRate * channels * bytesPerSample;
  const blockAlign = channels * bytesPerSample;
  const subChunk2Size = samples * channels * bytesPerSample;
  const chunkSize = 36 + subChunk2Size;

  const buffer = Buffer.alloc(44 + subChunk2Size);
  let offset = 0;

  // RIFF header
  buffer.write('RIFF', offset); offset += 4;
  buffer.writeUInt32LE(chunkSize, offset); offset += 4;
  buffer.write('WAVE', offset); offset += 4;

  // fmt sub-chunk
  buffer.write('fmt ', offset); offset += 4;
  buffer.writeUInt32LE(16, offset); offset += 4; // Subchunk1Size
  buffer.writeUInt16LE(1, offset); offset += 2; // AudioFormat (1 = PCM)
  buffer.writeUInt16LE(channels, offset); offset += 2;
  buffer.writeUInt32LE(sampleRate, offset); offset += 4;
  buffer.writeUInt32LE(byteRate, offset); offset += 4;
  buffer.writeUInt16LE(blockAlign, offset); offset += 2;
  buffer.writeUInt16LE(16, offset); offset += 2; // BitsPerSample

  // data sub-chunk
  buffer.write('data', offset); offset += 4;
  buffer.writeUInt32LE(subChunk2Size, offset); offset += 4;

  // Generate audio samples (descending tone from 400Hz to 100Hz)
  for (let i = 0; i < samples; i++) {
    const progress = i / samples; // 0 to 1
    const frequency = 400 - (300 * progress); // 400Hz down to 100Hz
    const amplitude = 32767 * (1 - progress * 0.3); // Fade out slightly
    const angle = (2 * Math.PI * frequency * i) / sampleRate;
    const sample = Math.sin(angle) * amplitude;
    
    // Add a slight "aah" sound by multiplying with a harmonic
    const sample2 = Math.sin(angle * 2) * amplitude * 0.3;
    const finalSample = Math.round(sample + sample2);
    
    buffer.writeInt16LE(Math.max(-32768, Math.min(32767, finalSample)), offset);
    offset += 2;
  }

  const mediaDir = path.join(__dirname, 'media');
  if (!fs.existsSync(mediaDir)) {
    fs.mkdirSync(mediaDir, { recursive: true });
  }

  fs.writeFileSync(path.join(mediaDir, 'faaahh.wav'), buffer);
  console.log('Generated faaahh.wav sound file');
}

generateFaaahSound();
