import { toast } from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'

export function myToast(textContent:string) {
  toast(textContent, {
    theme: 'dark',
    type: 'default',
    dangerouslyHTMLString: true,
  })
}
