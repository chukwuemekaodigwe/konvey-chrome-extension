const fetchData = async (url: string, method: string, data?: any) => {
  const bearer = await chrome.storage.local.get(['konvey_token'])
  const baseUrl = await chrome.storage.local.get(['konvey_base_url'])
  //bearer.konvey_token =
  //  '6273|rwTL4p2xRXb3gqUul0O8bEnCcGZUiX4aq1bZuEHwPhv7MKoC14w35TO5t5GwQmLGpckBi3DN7YBYiaIwvJoxxRtACksoIMbejoul5ElrDP17Py33YX40ENVlyCFzsL00Unds8EoNtcqI0OT32fX3oNtA1ph7xcqAoDJPidSc8x4yqFLA3K0S3H6A6MViHw1kz9IswC8VcpU5u7KAe2BgGpzSq9UrlOS0qqwTtHWg5nVMvu2X'
 // baseUrl.konvey_base_url = 'https://api.konvey.app/api'
  
  const res = new Promise((resolve, reject) => {
    fetch(`${baseUrl.konvey_base_url}${url}`, {
      method: method,
      headers: {
        authorization: `Bearer ${bearer.konvey_token}`,
      },
      body: data ? JSON.stringify(data) : undefined,
    })
      .then((res) => {
        resolve(res.json())
      })
      .catch((err) => {
         
        reject(err)
      })
  })
  return res
}

const getRecords = () => {
  return fetchData('/recordings/my-recordings', 'GET')
}

const getRequests = () => {
  return fetchData('/recordings/requested-links?page=1', 'GET')
}

const deleteRequest = (id: string) => {
  return fetchData('/categories/' + id + '/delete', 'DELETE')
}

const deleteRecording = (id: string) => {
  return fetchData('/recordings/' + id + '/delete', 'DELETE')
}

const createRequestLink = (label: string) => {
  
  return fetchData('/recordings/new-request', 'POST', {
    label: label,
    request_type: 'link',
  })
}

const uploadVideo = (data: object) => {
  return fetchData('/recordings/upload-video', 'POST', { ...data })
}

const checkIfCanCreate = () => {
  return fetchData('/recordings/can-user-upload', 'GET')
}

export {
  getRecords,
  getRequests,
  deleteRequest,
  deleteRecording,
  createRequestLink,
  uploadVideo,
  checkIfCanCreate,
  fetchData
}
