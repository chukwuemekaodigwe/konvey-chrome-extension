<template>
    <div>
      <div>
        
        <div v-if="!isPreviewing">
          <video ref="video" :autoplay="true" :muted="true" width="100%" height="auto"></video>
          <button @click="startCapture">Start Capture</button>
        </div>
        <div v-else>
          <video ref="preview" :src="previewUrl" controls autoplay></video>
        </div>
        <div>
          <button @click="togglePreview">{{ isPreviewing ? 'Back to Camera' : 'Preview' }}</button>
          
          <button @click="stopCapture">Stop Capture</button>
          <button :disabled="!videoBlob" @click="uploadVideo">Upload Video</button>
        </div>
      </div>
      
    </div>
  </template>
  
  <script>
  
  export default {
    name: 'CameraCapture',
    setup() {
      const isPreviewing = ref(false);
      const videoBlob = ref(null);
      const previewUrl = ref('');
      let mediaRecorder;
      let cameraStream;
      let setting = {
        video: {
          height: 400,
          width: 600
        },
        audio: {
              echoCancellation: true,
              noiseSuppression: true,
              sampleRate: 44100,
            }
      }
      const startCapture = async () => {
        try {
          cameraStream = await navigator.mediaDevices.getUserMedia(setting);
          const videoElement = document.querySelector('video');
          videoElement.srcObject = cameraStream;
          mediaRecorder = new MediaRecorder(cameraStream);
          const chunks = [];
          mediaRecorder.ondataavailable = (event) => {
            chunks.push(event.data);
            
          };
          mediaRecorder.onstop = () => {
            const blob = new Blob(chunks, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            console.log(url)
            console.log({'blob from onstop': blob})
            videoBlob.value = blob;
            previewUrl.value = url;
          };
          mediaRecorder.start();
        } catch (error) {
          console.error('Error starting capture:', error);
        }
      };
  
      const togglePreview = () => {
        isPreviewing.value = !isPreviewing.value;
        console.log(videoBlob.value)
        console.log(previewUrl.value)
        // if (!isPreviewing.value) {
        //   stopCapture();
        // }
      };
  
      const stopCapture = () => {
        console.log(cameraStream)
        console.log(mediaRecorder)
        if (cameraStream) {
          cameraStream.getTracks().forEach(track => track.stop());
        }
        if (mediaRecorder && mediaRecorder.state === 'recording') {
          mediaRecorder.stop();
        }
      };
  
      const uploadVideo = () => {
        if (videoBlob.value) {
          // Implement upload functionality here
          console.log('Uploading video...');
        }
      };
  
      return {
        isPreviewing,
        videoBlob,
        previewUrl,
        startCapture,
        togglePreview,
        stopCapture,
  
        uploadVideo
      };
    }
  };
  </script>
  
  <style scoped>
  /* Add your CSS styles here */
  </style>
  