import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'

export const useAppStore = defineStore('app', () => {
  const count = useStorage('count', 0)
  const baseURL = useStorage('baseURL', 'https://api.konvey.app/api')
  const konvey_base_url = useStorage('konvey_base_url', 'https://konvey.app/')
  const captureSetting = useStorage('captureSetting', {
    type: '',
    audio: true,
    quality: '',
    height: 0,
    width: 0
  })
  const start_timer = useStorage('start_timer', true)
  const start_time = useStorage('start_time', 0)
  const current_time = useStorage('current_time', '00:00:00')
  const blobUrl = ref()
  const camera_shape = useStorage('camera_shape', 'rounded')

  const stream = useStorage('stream', null)
  const show_timer = useStorage('show_timer', false)
  return {
    count,
    baseURL,
    konvey_base_url,
    captureSetting,
    blobUrl,
    camera_shape,
    show_timer,
    stream, 
    start_timer,
    start_time,
    current_time
  }
})


