import {cp, mkdir, readFile, copyFile, readdir} from 'node:fs/promises'
import {resolve,join,sep} from 'node:path'
import {fileURLToPath} from 'node:url'

const [out, art, ...extra] = process.argv.slice(2)
if (!out || extra.length) throw Error('node create.mjs NEW_DIRECTORY [PNG_DIRECTORY]')
const starter = fileURLToPath(new URL('../assets/starter/', import.meta.url))
const dest = resolve(out)
if ((dest + sep).startsWith(starter)) throw Error('Выберите каталог вне шаблона')
const files=['cover.png','stop.png','pair.png','hug.png']
if (art) {
  for(const file of files){
    const data=await readFile(join(art,file))
    if (data.length<33 || data.subarray(0,8).toString('hex')!=='89504e470d0a1a0a') throw Error(file+' — ожидается PNG')
    const w=data.readUInt32BE(16), h=data.readUInt32BE(20)
    console.log(file,w,h)
    if(['pair.png','hug.png'].includes(file)&&data[25]!==6)throw Error(file+' — требуется RGBA')
    if(file==='pair.png' && (Math.floor(w/443)!==4||Math.floor(h/443)!==2))
      throw Error('Адаптируйте сетку в world.ts. Для произвольной графики создайте проект без второго аргумента.')
  }
}
await mkdir(dest)
for(const file of await readdir(starter)) await cp(join(starter,file),join(dest,file),{recursive:true,force:false,errorOnExist:true})
const dir=join(dest,'public','art')
await mkdir(dir,{recursive:true})
if(art) for(const file of files) await copyFile(join(art,file),join(dir,file))
else console.log('До запуска добавьте в public/art:',files.join(', '))
console.log('Создан проект',dest)
