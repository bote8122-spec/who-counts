import {build} from 'esbuild'
import fs from 'node:fs'
const {outputFiles:[bundle]}=await build({entryPoints:['app.jsx'], bundle:true, minify:true,
  write:false, legalComments:'inline', define:{'process.env.NODE_ENV':'"production"'}})
const css=fs.readFileSync('style.css','utf8')
const notices=['react','react-dom','scheduler'].map(n=>n+'\n'+fs.readFileSync('node_modules/'+n+'/LICENSE','utf8')).join('\n')
fs.writeFileSync('THIRD_PARTY.txt',notices)
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Who Counts? | A lesson in weighted means</title><style>'+css+'</style></head><body><div id="root"></div><script>'+bundle.text.replace(/<\/script/gi,'<\\/script')+'</script><!--\n'+notices+'\n--></body></html>'
fs.writeFileSync('index.html',html)
console.log('Built index.html ('+html.length+' characters)')
