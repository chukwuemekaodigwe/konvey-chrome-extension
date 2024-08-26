<template>
    <div>
      <h2>Screen, Camera, and Microphone Capture</h2>
      <div>
        <div>
          <video id="preview" ref="video" :autoplay="true" :muted="true" width="100%" height="auto"></video>
        </div>
        <video
          ref="screenPreview"
          :src="screenStreamUrl"
          muted
          autoplay
        ></video>
        <video
          ref="cameraPreview"
          :src="cameraStreamUrl"
          autoplay
        ></video>
      </div>
      
      <button @click="startCapture">Start</button>
      <button @click="stopCapture">Stop</button>
    </div>
  </template>
  
  <script>
  import { ref } from 'vue'
  
  export default {
    name: 'CaptureComponent',
    setup() {
      const screenStreamUrl = ref('')
      const cameraStreamUrl = ref('')
      const screenStream = ref(null)
      const cameraStream = ref(null)
      const recording = ref(false)
      const cameraPreview = ref(null)
      let mediaRecorder
  
      const startCapture = async () => {
        try {
          screenStream.value = await navigator.mediaDevices.getDisplayMedia({
            video: true,
          })
          cameraStream.value = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          })
          const videoElement = document.querySelector('#preview');
          videoElement.srcObject = cameraStream.value;
          // Creating a MediaRecorder to record the streams into Blobs
          const screenRecorder = new MediaRecorder(screenStream.value)
          const cameraRecorder = new MediaRecorder(cameraStream.value)
  
          const screenChunks = []
          const cameraChunks = []
  
          screenRecorder.ondataavailable = (event) => {
            screenChunks.push(event.data)
          }
  
          cameraRecorder.ondataavailable = (event) => {
            cameraChunks.push(event.data)
          }
  
          screenRecorder.onstop = () => {
            const screenBlob = new Blob(screenChunks, { type: 'video/webm' })
            screenStreamUrl.value = URL.createObjectURL(screenBlob)
          }
  
          cameraRecorder.onstop = () => {
            const cameraBlob = new Blob(cameraChunks, { type: 'video/webm' })
            cameraStreamUrl.value = URL.createObjectURL(cameraBlob)
          }
  
          screenRecorder.start()
          cameraRecorder.start()
        } catch (error) {
          console.error('Error starting capture:', error)
        }
      }
  
      const stopCapture = () => {
        if (screenStream.value) {
          screenStream.value.getTracks().forEach((track) => track.stop())
        }
        if (cameraStream.value) {
          cameraStream.value.getTracks().forEach((track) => track.stop())
        }
        screenStreamUrl.value = ''
        cameraStreamUrl.value = ''
      }
  
      const toggleRecording = () => {
        if (!recording.value) {
          mediaRecorder = new MediaRecorder(
            new MediaStream([
              ...screenStream.value.getTracks(),
              ...cameraStream.value.getTracks(),
            ])
          )
          const chunks = []
          mediaRecorder.ondataavailable = (event) => {
            chunks.push(event.data)
          }
          mediaRecorder.onstop = () => {
            const blob = new Blob(chunks, { type: 'video/webm' })
            const url = URL.createObjectURL(blob)
            // Store or handle the recorded video URL here
          }
          mediaRecorder.start()
        } else {
          mediaRecorder.stop()
        }
        recording.value = !recording.value
      }
  
      const previewRecording = () => {
        // Implement preview functionality here
      }
  
      return {
        startCapture,
        stopCapture,
        screenStreamUrl,
        cameraStreamUrl,
        recording,
        toggleRecording,
        previewRecording,
      }
    },
  }
  </script>
  
  <style scoped>
  video {
    width: 50%;
    margin: 10px;
  }
  </style>
  