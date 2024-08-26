import { readFile, writeFile } from 'fs/promises';

const mergePermissions = (options = {}) => {
    const {src = 'dist/manifest.json', dest = 'dist/manifest.json', permissions = []} = options;
    const hook = 'writeBundle';
    return {
        name: 'merge-permissions',
        [hook]: async () => {
            if(permissions.length > 0) {
                let manifest = await readFile(src, 'utf8');
                manifest = JSON.parse(manifest);
                manifest['permissions'] = manifest['permissions'].concat(permissions);
                await writeFile(dest, JSON.stringify(manifest, null, 2));
            }
        }
    }
}

export default mergePermissions;