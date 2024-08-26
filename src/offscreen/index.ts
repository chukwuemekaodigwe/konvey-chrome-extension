import { myToast } from '@/utils/alerts'
import data from './data'
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type == 'get-user-recording' && message.target == 'offscreen') {
    handleMessage(message.data)
    sendResponse()
  } else if (
    message.type == 'stop-recording' &&
    message.target == 'offscreen'
  ) {
    //stopRecording()
    recorder.stop()
    sendResponse()
  }
})

let stream: MediaStream
let audioSteam: MediaStream
let combinedStream: any
let videoStream: MediaStream
let recorder: MediaRecorder
let videoRecorder: MediaRecorder
let media: MediaRecorder

async function handleMessage(message) {
  // if (message.data.type == 'screen') {
  navigator.mediaDevices
    .getDisplayMedia({
      video: true,
      audio: false,
    })
    .then(async (res) => {
      if (message.data.type == 'both') {
        
        chrome.runtime.sendMessage({ type: 'start_small', url: '' })
      }

      console.log('started')
      stream = res

      if (message.data.audio) {
        audioSteam = await navigator.mediaDevices.getUserMedia({
          //audio: true,
          video: false,
          audio: message.data.audio
            ? {
                echoCancellation: true,
                noiseSuppression: true,
                sampleRate: 44100,
              }
            : false,
        })
      }

      const mixedContext = new AudioContext()
      const mixedDest = mixedContext.createMediaStreamDestination()
      //console.log(mixedDest)
      mixedContext.createMediaStreamSource(audioSteam).connect(mixedDest)

      combinedStream = new MediaStream([
        stream.getVideoTracks()[0],
        mixedDest.stream.getTracks()[0],
      ])

      recorder = new MediaRecorder(stream)
      let chunks = []
      let url

      media = new MediaRecorder(combinedStream)

      media.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data)
          // console.log({ 'on data available': chunks })
          // console.log({ 'URL ON DATA AVAILABLE': getURL(chunks) })
        }
      }

      recorder.onstop = async () => {
        stopRecording()
      }
      media.onstop = async () => {
        let url = await getURL(chunks)
        await chrome.runtime.sendMessage({ type: 'videoUrl', url: url })

        chunks = []

        //console.log(url)
        // uploadVideoOnly(url.blob, message)
      }

      media.start()
      recorder.start()
    })
    .catch((err) => {
      if (message.data.type == 'both') {
        console.log(err)
        chrome.runtime.sendMessage({ type: 'exit_small', url: err })
      }
    })

  // if (message.data.type == 'both') {
  //   chrome.runtime.sendMessage({ type: 'start_small', data: true })
  // }
}

async function stopRecording() {
  //console.log('STOPPPING FOUND')
  if (recorder && recorder.state === 'recording') {
    recorder.stop()
  }

  if (media && media.state === 'recording') {
    media.stop()
  }

  if (stream) {
    stream.getTracks().forEach((track) => track.stop())
  }

  if (audioSteam) {
    audioSteam.getTracks().forEach((track) => track.stop())
  }

  if (combinedStream) {
    combinedStream.getTracks().forEach((track) => track.stop())
  }

  if (videoStream) {
    videoStream.getTracks().forEach((track) => track.stop())
  }

  if (document.pictureInPictureElement) {
    document.exitPictureInPicture()
  }

  console.log('REACHED END STOPPING')
}

function processVideo(stream: MediaStream) {
  videoRecorder = new MediaRecorder(stream)
  let chunks = []
  let url

  videoRecorder.ondataavailable = (event) => {
    if (event.data.size > 0) {
      url = chunks.push(event.data)
    }
  }

  chunks = []
}

function getURL(chunks) {
  let type = MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')
    ? 'video/mp4;codecs=avc1'
    : 'video/webm;codec=h246'

  const blob = new Blob(chunks, {
    type: 'video/mp4',
  })
  const blobUrl = URL.createObjectURL(blob)

  return { blob: blob, url: blobUrl }
}

async function uploadVideoOnly(video: Blob, user: any) {
  let form = {
    title: '',
    note: '',
    videoUrl: '',
    videoBlob: video,
    previewUrl: '',
  }
  // console.log(video)
  try {
    if (form.videoBlob) {
      //  let user = await chrome.storage.local.get(['konvey_user'])
      user = user.user.konvey_user
      // user = data
      // Create FormData object to send the blob as a file
      const formData = await new FormData()
      formData.append('email', user.email)
      formData.append('record_title', form.title)
      formData.append('message', form.note)
      formData.append('user_id', user.account_id)
      formData.append('name', user.name ? user.name : 'konvey')

      formData.append(
        'file',
        form.videoBlob,
        new Date().toISOString().substring(0, 16) + '.mp4'
      )

      const url = 'https://api.konvey.app/api/recordings/upload-video'
      //const url = 'http://127.0.0.1:8000/api/upload'
      //console.log(formData)

      // Send the FormData object as the body of the request
      const request = new XMLHttpRequest()

      request.upload.addEventListener('loadend', (event) => {
        if (event.loaded !== 0) {
          // console.log(event)
          myToast('Uploading Completed')
        }
      })
      request.open('POST', url, true)
      request.setRequestHeader('Authorization', 'Bearer ' + user.token)
      request.setRequestHeader('Accept', 'application/json')
      //request.setRequestHeader('Content-Type', 'multipart/form-data; boundary=----WebKitFormBoundaryqTqJA0Vbbd2QoFgh')
      request.withCredentials = true
      const response = request.send(formData)

      myToast('Video uploaded successfully!')
      return response
    } else {
      myToast('Error: No video to upload.')
      console.error('No video to upload.')
    }
  } catch (error) {
    myToast('Error uploading video.')
    console.error('Error uploading video:', error)
  }
}

function getVideoElement() {
  let c = document.querySelector('body')
  c?.appendChild(videoElement)

  // videoElement.onloadedmetadata = function () {
  //   enterPictureInPicture(videoElement)
  // }
}

/**
 * Request Picture in Picture of Video.
 *
 * @param {HTMLVideoElement} videoElement
 * @returns {undefined}
 */

function enterPictureInPicture(videoElement) {
  if (
    document.pictureInPictureEnabled &&
    !videoElement.disablePictureInPicture
  ) {
    try {
      if (document.pictureInPictureElement) {
        document.exitPictureInPicture()
      }

      videoElement.requestPictureInPicture()
    } catch (err) {
      console.error(err)
    }
  }
}

function addVideo() {
  navigator.mediaDevices
    .getUserMedia({ video: true, audio: true })
    .then((stream) => {
      const video = document.createElement('video')
      video.srcObject = stream
      //     let doc = document.querySelector('.konvey-wrapper')
      //     doc?.append(video)
      // console.log(doc)

      video.onloadedmetadata = function () {
        enterPictureInPicture(video)
      }
    })
}
export {}
