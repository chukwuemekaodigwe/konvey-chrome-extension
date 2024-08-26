import {myToast} from './alerts'
interface Input {
    videoBlob: Blob,
    title: string,
    note: string,
    videoUrl: string
}

export const uploadVideo = async (form:Input) => {

    try {
      if (form.videoBlob) {
        let user = await chrome.storage.local.get(['konvey_user'])
        user = user.konvey_user
        // Create FormData object to send the blob as a file
        const formData = await new FormData()
        formData.append('email', user.email)
        formData.append('record_title', form.title)
        formData.append('message', form.note)
        formData.append('user_id', user.account_id)
        formData.append('name', user.name ? user.name : 'konvey')
  
        formData.append('file', form.videoBlob)
  
        const url = 'https://api.konvey.app/api/recordings/upload-video'
        //const url = 'http://127.0.0.1:8000/api/upload'
        //console.log(formData)
  
        // Send the FormData object as the body of the request
        const request = new XMLHttpRequest()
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
  