import WebSocket from "ws";
import { PassThrough } from "node:stream";
import { randomUUID } from "node:crypto";
import { isQwenVoice, qwenModel } from "./speaking-presets";
import { config } from "./live-settings";

// One committed utterance at a time. Only return a connection to the pool after
// response.done, never on the first audio chunk or response.audio.done.
export class QwenSpeech {
  private socket?: WebSocket;
  private stream?: PassThrough;
  private voice = "";

  async setMetadata(voice: string) {
    if (!isQwenVoice(voice)) throw Error("Unsupported voice");
    if (this.socket?.readyState === WebSocket.OPEN && this.voice === voice) return;
    this.close();
    const local = process.env.NODE_ENV === "development" && process.env.VERBA_TTS_TEST_PORT;
    const {space, secret} = local
      ? {space:"",secret:process.env.VERBA_TTS_TEST_TOKEN} : config();
    if (!secret || (local ? !/^\d{1,5}$/.test(local) : !/^[a-z0-9-]+$/i.test(space)))
      throw Error("TTS credentials missing");
    const url = local ? "ws://127.0.0.1:"+local :
      "wss://"+space+".cn-beijing.maas.aliyuncs.com/api-ws/v1/realtime?model="+qwenModel;
    const socket = this.socket = new WebSocket(url, {
      headers:{ Authorization:"Bearer "+secret }, handshakeTimeout:3400, maxPayload:4*1024*1024,
    });
    this.voice = voice;
    await new Promise<void>((resolve,reject)=>{
      const timer = setTimeout(()=>fail("Connection timeout"),4500);
      const fail = (message:string) => {
        clearTimeout(timer);
        if (this.socket === socket) this.close();
        reject(Error(message));
      };
      socket.on("error",()=>fail("Connection failed"));
      socket.on("close",()=>fail("Connection closed"));
      socket.on("message",data=>{
        if (this.socket !== socket) return;
        try {
          const event = JSON.parse(data.toString());
          switch(event.type) {
            case "session.created":
              this.send("session.update",{session:{mode:"commit",voice:voice.split(":")[1],
                language_type:"English",response_format:"mp3",sample_rate:24000}});
              break;
            case "session.updated":
              if (event.session?.voice !== voice.split(":")[1]) return fail("Unexpected voice");
              clearTimeout(timer);
              resolve();
              break;
            case "response.audio.delta":
            case "response.output_audio.delta":
              this.stream?.write(Buffer.from(event.delta,"base64"));
              break;
            case "response.done":
              if (event.response?.status !== "completed") return fail("Incomplete speech");
              this.stream?.end();
              this.stream = undefined;
              break;
            case "error": fail("Provider refused speech"); break;
          }
        } catch { fail("Invalid speech event"); }
      });
    });
  }

  private send(type:string, fields:object) {
    if (this.socket?.readyState !== WebSocket.OPEN) throw Error("Connection closed");
    this.socket.send(JSON.stringify({event_id:randomUUID(),type,...fields}));
  }

  toStream(text:string) {
    if (this.stream) throw Error("Speech busy");
    const audioStream = new PassThrough();
    this.send("input_text_buffer.append",{text});
    this.send("input_text_buffer.commit",{});
    this.stream = audioStream;
    return {audioStream};
  }

  close() {
    const socket = this.socket;
    this.socket = undefined;
    socket?.terminate();
    this.stream?.destroy(Error("Speech interrupted"));
    this.stream = undefined;
  }
}
