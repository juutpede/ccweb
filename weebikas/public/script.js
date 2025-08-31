const socket = io();

const localVideo = document.getElementById('localVideo');
const remoteVideo = document.getElementById('remoteVideo');
const joinBtn = document.getElementById('joinBtn');
const roomInput = document.getElementById('roomId');

let localStream, peerConn;
const config = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

async function initMedia() {
  localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  localVideo.srcObject = localStream;
}

joinBtn.onclick = async () => {
  const room = roomInput.value.trim();
  if (!room) return alert('Please enter a room name.');
  await initMedia();
  setupPeer(room);
  socket.emit('join', room);
};

function setupPeer(room) {
  peerConn = new RTCPeerConnection(config);
  localStream.getTracks().forEach(track => peerConn.addTrack(track, localStream));

  peerConn.onicecandidate = e => {
    if (e.candidate) socket.emit('ice-candidate', { room, candidate: e.candidate });
  };
  peerConn.ontrack = e => (remoteVideo.srcObject = e.streams[0]);

  socket.on('ready', async () => {
    const offer = await peerConn.createOffer();
    await peerConn.setLocalDescription(offer);
    socket.emit('offer', { room, offer });
  });

  socket.on('offer', async ({ offer }) => {
    await peerConn.setRemoteDescription(offer);
    const answer = await peerConn.createAnswer();
    await peerConn.setLocalDescription(answer);
    socket.emit('answer', { room, answer });
  });

  socket.on('answer', async ({ answer }) => {
    await peerConn.setRemoteDescription(answer);
  });

  socket.on('ice-candidate', async candidate => {
    try { await peerConn.addIceCandidate(candidate); } catch (err) { console.error(err); }
  });
}
