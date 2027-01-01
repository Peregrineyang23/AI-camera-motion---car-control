// Mono, little-endian PCM16, 20 ms per block. The graph is silent by design.
class PetOSCapture extends AudioWorkletProcessor {
  constructor() {
    super()
    this.block = new Int16Array(320)
    this.offset = 0
    this.phase = 0
    this.sum = 0
    this.count = 0
    this.meterSum = this.energy = 0
  }
  process(inputs) {
    const mono = inputs[0]?.[0]
    if (!mono) return true
    // The second path is filtered solely for voice activity. Send recognizers
    // the microphone's original spectrum, including low male fundamentals.
    const meter = inputs[1]?.[0] || mono
    for (let i=0;i<mono.length;i++) {
      this.sum += mono[i]
      this.meterSum += meter[i]
      this.count++
      this.phase += 16000
      if (this.phase < sampleRate) continue
      this.phase -= sampleRate
      const v = Math.max(-1,Math.min(1,this.sum / this.count))
      this.energy += (this.meterSum / this.count) ** 2
      this.sum = this.count = this.meterSum = 0
      this.block[this.offset++] = Math.round(v*32767)
      if (this.offset===320) {
        this.port.postMessage({pcm:this.block,rms:Math.sqrt(this.energy / 320)},[this.block.buffer])
        this.energy = 0
        this.block = new Int16Array(320)
        this.offset = 0
      }
    }
    return true
  }
}
registerProcessor('petos-capture',PetOSCapture)
