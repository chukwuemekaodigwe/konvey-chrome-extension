import { promisify } from 'util'
import { pipeline } from 'stream'
import fetch from 'node-fetch'
import { resolve as resolvePath } from 'path'
import { ReadStream, createWriteStream } from 'fs'
const streamPipeline = promisify(pipeline)

const localizeProject = {
  name: 'fetch-remote-files',
  resolveId(source: string) {
    if (/^https?:\/\//.test(source)) {
      return source
    }
    return null
  },
  async load(id: string) {
    if (/^https?:\/\//.test(id)) {
      console.log(`Fetching remote file: ${id}`)
      const response = await fetch(id)
      if (!response.ok) throw new Error(`Failed to fetch ${id}`)
      const code = await response.text()

      // Save fetched file locally for caching or future builds
      const fileName = id.split('/').pop() // Extract file name
      const filePath = resolvePath(__dirname, 'cached', fileName as string) // Define local path

      // Store the file in a local cache folder
      await streamPipeline(
        response.body as ReadStream,
        createWriteStream(filePath)
      )

      return code
    }
    return null
  },
}

export default localizeProject
