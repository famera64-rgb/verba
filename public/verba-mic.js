class Mic extends AudioWorkletProcessor {
  constructor() {
    super();
    this.packet = new Int16Array(800);
    this.index = 0;
  }
  process(inputs) {
    const samples = inputs[0][0];
    if (samples)
      for (const x of samples) {
        this.packet[this.index++] = Math.round(Math.max(-1, Math.min(1, x)) * 32767);
        if (this.index === 800) {
          this.port.postMessage(this.packet);
          this.index = 0;
        }
      }
    return true;
  }
}
registerProcessor("mic", Mic);
