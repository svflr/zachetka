import { copyFileSync, mkdirSync } from 'node:fs'
mkdirSync('dist-offline', { recursive: true })
copyFileSync('dist-offline/index.html', 'dist-offline/Zachetka-offline.html')
console.log('Создан dist-offline/Zachetka-offline.html')
