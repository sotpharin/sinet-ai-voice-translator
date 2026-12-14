import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Radio, Languages, Volume2, ArrowLeftRight, Square, Wifi } from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const LANGS = [
  {code:"km", name:"Khmer", native:"ខ្មែរ", flag:"🇰🇭"},
  {code:"en", name:"English", native:"English", flag:"🇬🇧"},
  {code:"zh", name:"Chinese", native:"中文", flag:"🇨🇳"},
  {code:"vi", name:"Vietnamese", native:"Tiếng Việt", flag:"🇻🇳"},
  {code:"th", name:"Thai", native:"ไทย", flag:"🇹🇭"},
  {code:"id", name:"Indonesian", native:"Bahasa Indonesia", flag:"🇮🇩"},
];

type Status = "idle" | "connecting" | "live" | "error";
export default function App() {
  const [status,setStatus] = useState<Status>("idle");
  const [from,setFrom] = useState("km");
  const [to,setTo] = useState("en");
  const [inputText,setInputText] = useState("");
  const [outputText,setOutputText] = useState("");
  const [muted,setMuted] = useState(false);
  const [error,setError] = useState("");
  const pc = useRef<RTCPeerConnection|null>(null);
  const stream = useRef<MediaStream|null>(null);
  const channel = useRef<RTCDataChannel|null>(null);
  const remoteAudio = useRef<HTMLAudioElement|null>(null);
  const fromLang = LANGS.find(x=>x.code===from)!;
  const toLang = LANGS.find(x=>x.code===to)!;

  useEffect(()=>()=>{ cleanup(); },[]);
  function cleanup() {
    channel.current?.close(); channel.current=null;
    pc.current?.getSenders().forEach(s=>s.track?.stop());
    pc.current?.close(); pc.current=null;
    stream.current?.getTracks().forEach(t=>t.stop()); stream.current=null;
    if(remoteAudio.current) remoteAudio.current.srcObject=null;
  }
  async function start() {
    setError(""); setInputText(""); setOutputText(""); setStatus("connecting");
    try {
      if(!navigator.mediaDevices?.getUserMedia) throw new Error("Microphone access requires HTTPS or localhost.");
      const r=await fetch(`${API}/api/live/session`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({target_language:to})});
      const data=await r.json();
      if(!r.ok) throw new Error(typeof data.detail==="string"?data.detail:JSON.stringify(data.detail||data));
      const secret=data.value;
      if(!secret) throw new Error("No temporary client secret was returned.");
      const media=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      stream.current=media;
      const peer=new RTCPeerConnection(); pc.current=peer;
      peer.ontrack=(e)=>{ if(remoteAudio.current){remoteAudio.current.srcObject=e.streams[0]; remoteAudio.current.play().catch(()=>{});} };
      media.getTracks().forEach(t=>peer.addTrack(t,media));
      const dc=peer.createDataChannel("oai-events"); channel.current=dc;
      dc.onmessage=(event)=>{
        try {
          const msg=JSON.parse(event.data);
          if(msg.type==="session.output_transcript.delta") setOutputText(old=>old+(msg.delta||""));
          if(msg.type==="session.input_transcript.delta") setInputText(old=>old+(msg.delta||""));
          if(msg.type==="session.output_transcript.done" && msg.transcript) setOutputText(old=>old||msg.transcript);
          if(msg.type==="session.input_transcript.done" && msg.transcript) setInputText(old=>old||msg.transcript);
          if(msg.type==="error") setError(msg.error?.message||"Realtime translation error.");
        } catch {}
      };
      const offer=await peer.createOffer(); await peer.setLocalDescription(offer);
      const sdpResponse=await fetch("https://api.openai.com/v1/realtime/translations/calls",{
        method:"POST",body:offer.sdp,headers:{"Authorization":`Bearer ${secret}`,"Content-Type":"application/sdp"}
      });
      if(!sdpResponse.ok) throw new Error(`Realtime connection failed (${sdpResponse.status}): ${(await sdpResponse.text()).slice(0,250)}`);
      await peer.setRemoteDescription({type:"answer",sdp:await sdpResponse.text()});
      setStatus("live");
    } catch(e) { cleanup(); setStatus("error"); setError(e instanceof Error?e.message:"Could not start live translation."); }
  }
  function stop(){cleanup();setStatus("idle");}
  function flip(){
    if(status==="live"||status==="connecting") stop();
    setFrom(to); setTo(from); setInputText(""); setOutputText(""); setError("");
  }
  function toggleMute(){
    const next=!muted; setMuted(next);
    stream.current?.getAudioTracks().forEach(t=>t.enabled=!next);
  }
  const statusLabel=status==="live"?"LIVE TRANSLATING":status==="connecting"?"CONNECTING":status==="error"?"NEEDS ATTENTION":"READY";
  return <main className="shell">
    <header className="top"><div className="brand"><div className="logo">S</div><div><b>SINET</b><span>AI VOICE TRANSLATOR</span></div></div><span className={`status ${status}`}><i/>{statusLabel}</span></header>
    <section className="hero"><div className="eyebrow"><Languages size={15}/> REAL-TIME • TWO-WAY CONVERSATION</div><h1>Speak freely.<br/><em>Understand each other.</em></h1><p>Live voice translation between Khmer, English, Chinese, Vietnamese, Thai and Indonesian.</p></section>
    <section className="panel">
      <div className="panelhead"><div><small>01 / LANGUAGE PAIR</small><h2>Choose conversation languages</h2></div><span className="liveTag">AUTO SPEECH DETECTION</span></div>
      <div className="languageRow">
        <div className="lang"><label>PERSON A SPEAKS</label><div className="langSelect"><span>{fromLang.flag}</span><select value={from} disabled={status==="live"||status==="connecting"} onChange={e=>setFrom(e.target.value)}>{LANGS.map(l=><option value={l.code} key={l.code}>{l.name} · {l.native}</option>)}</select></div></div>
        <button className="flip" onClick={flip} title="Reverse translation direction"><ArrowLeftRight/></button>
        <div className="lang"><label>PERSON B HEARS</label><div className="langSelect"><span>{toLang.flag}</span><select value={to} disabled={status==="live"||status==="connecting"} onChange={e=>setTo(e.target.value)}>{LANGS.filter(l=>l.code!==from).map(l=><option value={l.code} key={l.code}>{l.name} · {l.native}</option>)}</select></div></div>
      </div>
      <div className={`micStage ${status==="live"?"active":""}`}>
        <div className="orb"><Mic size={32}/></div>
        <h3>{status==="live"?"Listening and translating…":status==="connecting"?"Connecting securely…":"Ready for conversation"}</h3>
        <p>{status==="live"?`Speak ${fromLang.name}; translated ${toLang.name} audio will play automatically.`:"Start a live session, then speak naturally into your microphone."}</p>
        <div className="actions">
          {status!=="live"&&<button className="primary" disabled={status==="connecting"} onClick={start}>{status==="connecting"?"Connecting…":<><Radio size={18}/> Start live translation</>}</button>}
          {status==="live"&&<><button className="secondary" onClick={toggleMute}>{muted?<MicOff/>:<Mic/>}{muted?"Unmute microphone":"Mute microphone"}</button><button className="danger" onClick={stop}><Square size={16}/> End session</button></>}
        </div>
      </div>
      <div className="transcripts">
        <div className="transcript"><div className="transcriptHead"><span>{fromLang.flag} ORIGINAL SPEECH</span><small>{fromLang.name}</small></div><p>{inputText||"Your recognized speech will appear here…"}</p></div>
        <div className="transcript translated"><div className="transcriptHead"><span><Volume2 size={15}/> TRANSLATED SPEECH</span><small>{toLang.name}</small></div><p>{outputText||"Your translated speech will appear here…"}</p></div>
      </div>
      {error&&<div className="error">{error}</div>}
      <audio ref={remoteAudio} autoPlay playsInline/>
      <div className="hint"><Wifi size={15}/> Use headphones to reduce audio feedback. Tap ↔ to reverse the direction between speakers.</div>
    </section>
    <section className="features"><div><b>6 languages</b><span>Khmer · English · Chinese · Vietnamese · Thai · Indonesian</span></div><div><b>Low-latency streaming</b><span>Live speech-to-speech translation</span></div><div><b>Secure session</b><span>Temporary client secret; API key stays on server</span></div></section>
    <footer>SINET AI • Built for Telegram Mini App, Web and Mobile deployment</footer>
  </main>;
}
