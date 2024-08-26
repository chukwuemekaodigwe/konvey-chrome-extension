import { existsSync } from 'fs'
import { resolve as resolvePath } from 'path'

const verifyLocalResourcesPlugin = {
  name: 'verify-local-files',
  writeBundle: async (options, bundle) => {
    const missingFiles: string[] = []

    // Iterate over all the bundle entries to check for existence
    // @ts-ignore
    for (const [fileName, outputFile] of Object.entries(bundle)) {
      const filePath = resolvePath(options.dir, fileName)
      if (!existsSync(filePath)) {
        missingFiles.push(fileName)
      }
    }

    if (missingFiles.length > 0) {
      console.warn('Warning: The following files are missing after the build:')
      missingFiles.forEach((file) => console.warn(` - ${file}`))
    } else {
      console.log('All files are correctly bundled and available locally.')
    }
  },
}

export default verifyLocalResourcesPlugin
