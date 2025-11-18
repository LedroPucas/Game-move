let port, reader, buf = "";
window.triggerJump = function(){ started = true; if (player.onGround){ player.vy = JUMP; player.onGround = false; } };
function supported(){ return 'serial' in navigator }
function setBtnDisabled(dis){ const b = document.getElementById('connect-arduino'); if (b) b.disabled = dis; }
async function connect(){
  port = await navigator.serial.requestPort();
  await port.open({ baudRate: 9600 });
  const dec = new TextDecoderStream();
  const input = port.readable.pipeThrough(dec);
  reader = input.getReader();
  setBtnDisabled(true);
  while (true){
    const { value, done } = await reader.read();
    if (done) break;
    if (value){
      buf += value;
      let i;
      while ((i = buf.indexOf('\n')) >= 0){
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (line && line !== '0'){ window.triggerJump(); }
      }
    }
  }
}
document.addEventListener('DOMContentLoaded', ()=>{
  const btn = document.getElementById('connect-arduino');
  if (!btn) return;
  if (!supported()){ btn.textContent = 'Web Serial indisponível'; btn.disabled = true; return; }
  btn.addEventListener('click', ()=>{ if (!port) connect(); });
});
window.addEventListener('beforeunload', async ()=>{
  try { if (reader) await reader.cancel(); if (port) await port.close(); } catch(_) {}
});
