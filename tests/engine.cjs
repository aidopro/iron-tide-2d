const fs=require('node:fs')
const Tide = new Function(fs.readFileSync('src/fight.js','utf8')+'\nreturn Tide')()
module.exports={Tide}
