    // =============== Theme toggle ===============
    const darkToggle = document.getElementById('darkToggle');
    let dark = true;
    darkToggle.addEventListener('click',()=>{
      dark = !dark;
      document.body.style.background = dark
        ? 'linear-gradient(135deg,#0f172a 0%,#1e293b 100%)'
        : 'linear-gradient(135deg,#f8fafc 0%,#e2e8f0 100%)';
      document.body.style.color = dark ? '#fff' : '#0b1220';
      darkToggle.textContent = dark ? '🌙 Dark' : '☀️ Light';
    });

    // =============== Tabs ===============
    const btns = document.querySelectorAll('.tab-btn');
    const sections = document.querySelectorAll('.section');
    btns.forEach(b=>{
      const target = b.getAttribute('data-target');
      if(!target) return;
      b.addEventListener('click',()=>{
        btns.forEach(x=>x.classList.remove('active'));
        b.classList.add('active');
        sections.forEach(s=>s.classList.toggle('active', s.id===target));
      })
    })

    // =============== Helpers ===============
    const AZ = Array.from({length:26},(_,i)=>String.fromCharCode(65+i));
    const cleanAlpha = s=> (s||'').toUpperCase().replace(/[^A-Z]/g,'');

    // =============== Caesar ===============
    const wheel = document.getElementById('wheel');
    const caesarText = document.getElementById('caesarText');
    const caesarShift = document.getElementById('caesarShift');
    const shiftVal = document.getElementById('shiftVal');
    const caesarPlain = document.getElementById('caesarPlain');
    const caesarCipher = document.getElementById('caesarCipher');

    // render wheel letters around circle
    const radius = 130;
    const center = 160; // half of .wheel
    function renderWheel(){
      wheel.innerHTML='';
      AZ.forEach((ch,i)=>{
        const angle = (i/26)*2*Math.PI - Math.PI/2; // start at top
        const x = center + radius*Math.cos(angle);
        const y = center + radius*Math.sin(angle);
        const div = document.createElement('div');
        div.className='letter';
        div.style.left = x+'px';
        div.style.top = y+'px';
        div.style.animationDelay = (i * 0.05) + 's';
        div.textContent=ch;
        wheel.appendChild(div);
      });
    }
    renderWheel();

    function caesarEncrypt(text, shift){
      return text.split('').map(ch=>{
        const up = ch.toUpperCase();
        const idx = AZ.indexOf(up);
        if(idx===-1) return ch; // keep non-letters
        const ci = (idx + shift)%26;
        const out = AZ[ci];
        return ch===up? out : out.toLowerCase();
      }).join('');
    }

    function updateCaesar(){
      const shift = +caesarShift.value; shiftVal.textContent=shift;
      const text = caesarText.value || '';
      caesarPlain.textContent = text;
      caesarCipher.textContent = caesarEncrypt(text,shift);
      // highlight mapping of first alpha char with animation
      const letters = wheel.querySelectorAll('.letter');
      letters.forEach(l=>{
        l.classList.remove('active', 'source', 'target');
        l.style.transform = '';
      });
      const c = cleanAlpha(text)[0];
      if(!c) return;
      const from = AZ.indexOf(c);
      const to = (from+shift)%26;
      if(from>=0) {
        letters[from].classList.add('active', 'source');
        letters[from].style.transform = 'translate(-50%, -50%) scale(1.2) rotate(5deg)';
      }
      if(to>=0) {
        setTimeout(() => {
          letters[to].classList.add('active', 'target');
          letters[to].style.transform = 'translate(-50%, -50%) scale(1.2) rotate(-5deg)';
        }, 200);
      }
      // Add connecting line animation
      drawConnectionLine(from, to, shift);
    }
    function drawConnectionLine(from, to, shift) {
      const existingLine = wheel.querySelector('.connection-line');
      if(existingLine) existingLine.remove();
      
      if(from < 0 || to < 0) return;
      
      const fromAngle = (from/26)*2*Math.PI - Math.PI/2;
      const toAngle = (to/26)*2*Math.PI - Math.PI/2;
      const fromX = center + (radius-15)*Math.cos(fromAngle);
      const fromY = center + (radius-15)*Math.sin(fromAngle);
      const toX = center + (radius-15)*Math.cos(toAngle);
      const toY = center + (radius-15)*Math.sin(toAngle);
      
      const line = document.createElement('div');
      line.className = 'connection-line';
      const length = Math.sqrt((toX-fromX)**2 + (toY-fromY)**2);
      const angle = Math.atan2(toY-fromY, toX-fromX) * 180/Math.PI;
      
      line.style.cssText = `
        position: absolute;
        left: ${fromX}px;
        top: ${fromY}px;
        width: ${length}px;
        height: 2px;
        background: linear-gradient(90deg, #6366f1, #8b5cf6);
        transform-origin: 0 50%;
        transform: rotate(${angle}deg);
        opacity: 0;
        animation: drawLine 0.5s ease-out 0.3s forwards;
        border-radius: 1px;
        box-shadow: 0 0 8px rgba(99, 102, 241, 0.6);
      `;
      wheel.appendChild(line);
    }
    
    caesarText.addEventListener('input',updateCaesar);
    caesarShift.addEventListener('input',updateCaesar);
    updateCaesar();

    // =============== Vigenere ===============
    const recta = document.getElementById('recta');
    const vigText = document.getElementById('vigText');
    const vigKey = document.getElementById('vigKey');
    const vigOut = document.getElementById('vigOut');

    function buildRecta(){
      recta.innerHTML='';
      // headers row (0th row)
      const headCorner = document.createElement('div'); headCorner.className='cell h first-row first-col'; headCorner.textContent=''; recta.appendChild(headCorner);
      AZ.forEach(ch=>{const d=document.createElement('div');d.className='cell h first-row';d.textContent=ch;recta.appendChild(d)});
      // 26 rows
      AZ.forEach((rowChar,row)=>{
        const h=document.createElement('div');h.className='cell h first-col';h.textContent=rowChar;recta.appendChild(h);
        for(let col=0; col<26; col++){
          const d=document.createElement('div');d.className='cell';
          d.dataset.row=row; d.dataset.col=col;
          d.textContent = AZ[(row+col)%26];
          recta.appendChild(d);
        }
      })
    }
    buildRecta();

    function vigenere(text,key){
      text = cleanAlpha(text); key = cleanAlpha(key);
      if(!key) return '';
      let out=''; let k=0;
      for(let i=0;i<text.length;i++){
        const t = text.charCodeAt(i)-65;
        const s = key.charCodeAt(k%key.length)-65;
        out += AZ[(t+s)%26];
        k++;
      }
      return out;
    }

    function highlightRecta(text,key){
      const cells = recta.querySelectorAll('.cell');
      cells.forEach(c=>c.classList.remove('hl', 'key-hl', 'plaintext-hl'));
      text = cleanAlpha(text); key = cleanAlpha(key);
      if(!text || !key) return;
      for(let i=0;i<Math.min(text.length,20);i++){ // highlight up to first 20 pairs
        const row = key.charCodeAt(i%key.length)-65;
        const col = text.charCodeAt(i)-65;
        
        // Highlight the intersection cell
        const idx = 1 + col + (row+1)*27; // grid math with headers
        const cell = recta.children[idx];
        if(cell) cell.classList.add('hl');
        
        // Highlight the key letter in the 0th column (first data column)
        const keyHeaderIdx = (row+1)*27; // Key letter in 0th data column
        const keyHeaderCell = recta.children[keyHeaderIdx];
        if(keyHeaderCell) keyHeaderCell.classList.add('key-hl');
        
        // Highlight the plaintext letter in the 0th row (header row)
        const plaintextHeaderIdx = 1 + col; // Plaintext letter in header row
        const plaintextHeaderCell = recta.children[plaintextHeaderIdx];
        if(plaintextHeaderCell) plaintextHeaderCell.classList.add('plaintext-hl');
      }
    }

    function updateVigenere(){
      const t = vigText.value; const k = vigKey.value;
      const result = vigenere(t,k);
      
      // Animate the output text character by character
      vigOut.textContent = '';
      for(let i = 0; i < result.length; i++) {
        setTimeout(() => {
          vigOut.textContent += result[i];
        }, i * 50);
      }
      
      highlightRecta(t,k);
    }
    vigText.addEventListener('input',updateVigenere);
    vigKey.addEventListener('input',updateVigenere);
    updateVigenere();

    // =============== AES round (true transforms) ===============
    const aesState = document.getElementById('aesState');
    const aesSub = document.getElementById('aesSub');
    const aesShift = document.getElementById('aesShift');
    const aesMix = document.getElementById('aesMix');
    const aesAdd = document.getElementById('aesAdd');
    const aesText = document.getElementById('aesText');
    const aesKey = document.getElementById('aesKey');
    const aesStart = document.getElementById('aesStart');
    const aesFast = document.getElementById('aesFast');
    const aesOut = document.getElementById('aesOut');

    // AES S-box
    const SBOX = [
      0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
      0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
      0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
      0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
      0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
      0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
      0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
      0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
      0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
      0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
      0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
      0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
      0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
      0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
      0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
      0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16
    ];

    function xtime(a){ return ((a<<1) ^ ((a & 0x80)?0x1b:0)) & 0xff; }
    function mul(a,b){
      // multiply in GF(2^8)
      let res = 0;
      for(let i=0;i<8;i++){
        if(b & 1) res ^= a;
        const hi = a & 0x80; a = (a<<1) & 0xff; if(hi) a ^= 0x1b; b >>= 1;
      }
      return res;
    }

    function toState(bytes){ // column-major
      const s=[[],[],[],[]];
      for(let i=0;i<16;i++){ s[i%4][Math.floor(i/4)] = bytes[i]; }
      return s;
    }
    function fromState(s){ const out=new Array(16); for(let i=0;i<16;i++){ out[i]=s[i%4][Math.floor(i/4)]; } return out; }

    function renderGrid(el, bytes, mark, delay = 0){
      el.innerHTML='';
      bytes.forEach((b,i)=>{
        const d=document.createElement('div'); d.className='aes-cell';
        if(mark && mark[i]) d.classList.add('changed');
        d.textContent = b.toString(16).padStart(2,'0');
        d.style.opacity = '0';
        d.style.transform = 'scale(0.8)';
        d.style.animation = `aesAppear 0.3s ease-out ${delay + i * 0.05}s forwards`;
        el.appendChild(d);
      });
    }

    function subBytes(state){
      const s = state.map(col=>col.slice());
      for(let r=0;r<4;r++) for(let c=0;c<4;c++) s[r][c] = SBOX[s[r][c]];
      return s;
    }
    function shiftRows(state){
      const s = state.map(col=>col.slice());
      // rows are s[row][col]; shift left by row index
      for(let r=1;r<4;r++){
        const row = [s[r][0],s[r][1],s[r][2],s[r][3]];
        for(let c=0;c<4;c++) s[r][c] = row[(c+r)%4];
      }
      return s;
    }
    function mixColumns(state){
      const s = state.map(col=>col.slice());
      for(let c=0;c<4;c++){
        const a0=s[0][c],a1=s[1][c],a2=s[2][c],a3=s[3][c];
        s[0][c] = (mul(2,a0) ^ mul(3,a1) ^ a2 ^ a3) & 0xff;
        s[1][c] = (a0 ^ mul(2,a1) ^ mul(3,a2) ^ a3) & 0xff;
        s[2][c] = (a0 ^ a1 ^ mul(2,a2) ^ mul(3,a3)) & 0xff;
        s[3][c] = (mul(3,a0) ^ a1 ^ a2 ^ mul(2,a3)) & 0xff;
      }
      return s;
    }
    function addRoundKey(state, keyBytes){
      const s = fromState(state);
      const out = s.map((b,i)=> b ^ keyBytes[i]);
      return toState(out);
    }

    function strToBytes16(str){
      const arr = new Array(16).fill(0x20);
      for(let i=0;i<Math.min(16,str.length);i++) arr[i]=str.charCodeAt(i)&0xff;
      return arr;
    }

    function visualizeAES(){
      const pt = strToBytes16(aesText.value||'');
      const key = strToBytes16(aesKey.value||'');
      
      // Clear all grids first
      [aesSub, aesShift, aesMix, aesAdd].forEach(grid => grid.innerHTML = '');
      aesOut.textContent = '';
      
      // initial state with animation
      renderGrid(aesState, pt, null, 0);
      let state = toState(pt);
      
      // Round steps with sequential animations
      setTimeout(() => {
        const s1 = subBytes(state); 
        const prevBytes = fromState(state);
        const newBytes = fromState(s1);
        const changes = newBytes.map((b, i) => b !== prevBytes[i]);
        renderGrid(aesSub, newBytes, changes, 0);
        state = s1;
      }, 500);
      
      setTimeout(() => {
        const s2 = shiftRows(state);
        const prevBytes = fromState(state);
        const newBytes = fromState(s2);
        const changes = newBytes.map((b, i) => b !== prevBytes[i]);
        renderGrid(aesShift, newBytes, changes, 0);
        state = s2;
      }, 1000);
      
      setTimeout(() => {
        const s3 = mixColumns(state);
        const prevBytes = fromState(state);
        const newBytes = fromState(s3);
        const changes = newBytes.map((b, i) => b !== prevBytes[i]);
        renderGrid(aesMix, newBytes, changes, 0);
        state = s3;
      }, 1500);
      
      setTimeout(() => {
        const s4 = addRoundKey(state, key);
        const prevBytes = fromState(state);
        const newBytes = fromState(s4);
        const changes = newBytes.map((b, i) => b !== prevBytes[i]);
        renderGrid(aesAdd, newBytes, changes, 0);
      }, 2000);

      // final ciphertext with typewriter effect
      setTimeout(() => {
        const iv = CryptoJS.enc.Hex.parse('00000000000000000000000000000000');
        const keyWord = CryptoJS.enc.Utf8.parse((aesKey.value||'').padEnd(16,' ').slice(0,16));
        const msgWord = CryptoJS.enc.Utf8.parse((aesText.value||'').padEnd(16,' ').slice(0,16));
        const cipher = CryptoJS.AES.encrypt(msgWord, keyWord, { iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.NoPadding });
        const result = cipher.ciphertext.toString(CryptoJS.enc.Hex);
        
        // Typewriter effect for final output
        let i = 0;
        const typeInterval = setInterval(() => {
          aesOut.textContent += result[i];
          i++;
          if(i >= result.length) clearInterval(typeInterval);
        }, 30);
      }, 2500);
    }
    aesStart.addEventListener('click', visualizeAES);
    aesFast.addEventListener('click', ()=>{
      const msg = aesText.value||''; const key=aesKey.value||'';
      const iv = CryptoJS.enc.Hex.parse('00000000000000000000000000000000');
      const k = CryptoJS.enc.Utf8.parse(key.padEnd(16,' ').slice(0,16));
      const m = CryptoJS.enc.Utf8.parse(msg.padEnd(16,' ').slice(0,16));
      const cipher = CryptoJS.AES.encrypt(m, k, { iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.NoPadding });
      aesOut.textContent = cipher.ciphertext.toString(CryptoJS.enc.Hex);
    });

    // =============== Hashing (SHA-256) ===============
    const hashText = document.getElementById('hashText');
    const hashBtn = document.getElementById('hashBtn');
    const hashOut = document.getElementById('hashOut');
    const hashBlocks = document.getElementById('hashBlocks');
    const hashFlip = document.getElementById('hashFlip');

    function hashNow(){
      const msg = hashText.value||'';
      const hash = CryptoJS.SHA256(msg).toString(CryptoJS.enc.Hex);
      
      // Animate hash output with typewriter effect
      hashOut.textContent = '';
      for(let i = 0; i < hash.length; i++) {
        setTimeout(() => {
          hashOut.textContent += hash[i];
        }, i * 20);
      }
      
      // block viz: chunk into 8-char pieces with staggered animation
      hashBlocks.innerHTML='';
      for(let i=0;i<hash.length;i+=8){
        const span=document.createElement('span'); 
        span.className='hash-block mono';
        span.textContent = hash.slice(i,i+8);
        span.style.opacity = '0';
        span.style.transform = 'translateY(20px) scale(0.9)';
        span.style.animation = `hashBlockAppear 0.4s ease-out ${(i/8) * 0.1}s forwards`;
        hashBlocks.appendChild(span);
      }
    }
    hashBtn.addEventListener('click',hashNow);
    hashFlip.addEventListener('click',()=>{
      const v = hashText.value||'';
      if(!v.length){ hashText.value='a'; } else {
        const last = v[v.length-1];
        hashText.value = v.slice(0,-1) + (last === last.toUpperCase()? last.toLowerCase(): last.toUpperCase());
      }
      hashNow();
    });

  // =============== Steganography (LSB) ===============
const imgInput = document.getElementById("imgInput");
const secret = document.getElementById("secret");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const stegoInfo = document.getElementById("stegoInfo");
const extractOut = document.getElementById("extractOut");
const hideBtn = document.getElementById("hideBtn");
const extractBtn = document.getElementById("extractBtn");
const downloadBtn = document.getElementById("downloadBtn");

function hideMessage() {
  const file = imgInput.files[0];
  if (!file) {
    stegoInfo.textContent = "⚠️ Please upload an image first!";
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    const img = new Image();
    img.src = e.target.result;
    img.onload = function () {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      let imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let data = imgData.data;
      let originalData = new Uint8ClampedArray(data);

      // Validate message length
      let message = secret.value;
      if (message.length === 0) {
        stegoInfo.innerHTML = '<span style="color: #ef4444;">⚠️ Please enter a message to hide!</span>';
        return;
      }
      
      if (message.length > (canvas.width * canvas.height) / 8) {
        stegoInfo.innerHTML = '<span style="color: #ef4444;">⚠️ Message too long for this image!</span>';
        return;
      }
      
      // Add null terminator to detect end
      message += "\0";
      let msgIndex = 0;
      let modifiedPixels = [];

      // Hide message in LSB of red channel
      for (let i = 0; i < data.length && msgIndex < message.length * 8; i += 4) {
        let charCode = message.charCodeAt(Math.floor(msgIndex / 8));
        let bit = (charCode >> (msgIndex % 8)) & 1;
        let originalRed = data[i];
        
        // Ensure we're working with valid pixel data
        if (data[i] !== undefined) {
          data[i] = (data[i] & 0xFE) | bit; // Store in Red channel LSB
          
          // Track modified pixels for visualization
          if (data[i] !== originalRed) {
            modifiedPixels.push(i / 4);
          }
        }
        msgIndex++;
      }

      ctx.putImageData(imgData, 0, 0);
      
      // Animate the hiding process
      stegoInfo.innerHTML = `<span style="color: #10b981;">✅ Message hidden in image!</span><br><small>Modified ${modifiedPixels.length} pixels</small>`;
      
      // Briefly highlight modified pixels
      highlightModifiedPixels(modifiedPixels);
      
      downloadBtn.style.display = "inline-block";
    };
  };
  reader.readAsDataURL(file);
}

function extractMessage() {
  if (canvas.width === 0 || canvas.height === 0) {
    extractOut.textContent = "⚠️ Please upload an image first!";
    return;
  }

  let imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let data = imgData.data;
  let bits = [];
  
  // Extract bits from red channel LSB
  for (let i = 0; i < data.length; i += 4) {
    bits.push(data[i] & 1);
  }

  let chars = [];
  let foundMessage = false;
  
  // Convert bits to characters
  for (let i = 0; i < bits.length; i += 8) {
    if (i + 7 >= bits.length) break;
    
    let byte = 0;
    for (let j = 0; j < 8; j++) {
      byte |= bits[i + j] << j;
    }
    
    if (byte === 0) {
      foundMessage = chars.length > 0;
      break; // stop at null terminator
    }
    
    // Only add printable characters
    if (byte >= 32 && byte <= 126) {
      chars.push(String.fromCharCode(byte));
    } else if (chars.length > 0) {
      // If we've started finding a message but hit non-printable, might be corruption
      break;
    }
  }

  const message = chars.join("");
  
  if (!foundMessage || message.length === 0) {
    extractOut.innerHTML = '<span style="color: #ef4444;">⚠️ No hidden message found. Image may be compressed or not contain steganography data.</span>';
    return;
  }
  
  // Animate extraction with typewriter effect
  extractOut.innerHTML = '<span style="color: #10b981;">✅ Message extracted:</span><br>';
  const messageSpan = document.createElement('span');
  messageSpan.className = 'mono';
  extractOut.appendChild(messageSpan);
  
  for(let i = 0; i < message.length; i++) {
    setTimeout(() => {
      messageSpan.textContent += message[i];
    }, i * 100);
  }
}

function downloadStegoImage() {
  if (canvas.width === 0 || canvas.height === 0) {
    stegoInfo.textContent = "⚠️ No image to download!";
    return;
  }
  
  // Use PNG format with maximum quality to preserve LSB data
  canvas.toBlob((blob) => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "stego_image.png";
    link.click();
    URL.revokeObjectURL(link.href);
  }, 'image/png', 1.0); // PNG format, maximum quality
}


    function highlightModifiedPixels(pixelIndices) {
      if (pixelIndices.length === 0) return;
      
      const overlay = document.createElement('canvas');
      overlay.width = canvas.width;
      overlay.height = canvas.height;
      overlay.style.position = 'absolute';
      overlay.style.top = canvas.offsetTop + 'px';
      overlay.style.left = canvas.offsetLeft + 'px';
      overlay.style.pointerEvents = 'none';
      overlay.style.opacity = '0';
      overlay.style.transition = 'opacity 0.3s ease';
      canvas.parentNode.appendChild(overlay);
      
      const overlayCtx = overlay.getContext('2d');
      overlayCtx.fillStyle = 'rgba(99, 102, 241, 0.6)';
      
      // Highlight pixels in batches for animation
      pixelIndices.slice(0, 100).forEach((pixelIndex, i) => {
        setTimeout(() => {
          const x = pixelIndex % canvas.width;
          const y = Math.floor(pixelIndex / canvas.width);
          overlayCtx.fillRect(x, y, 1, 1);
        }, i * 2);
      });
      
      overlay.style.opacity = '1';
      
      // Fade out after 2 seconds
      setTimeout(() => {
        overlay.style.opacity = '0';
        setTimeout(() => overlay.remove(), 300);
      }, 2000);
    }
    
    hideBtn.addEventListener('click', hideMessage);
    extractBtn.addEventListener('click', extractMessage);
    downloadBtn.addEventListener('click', downloadStegoImage);

    // initial hashes display
    hashNow();