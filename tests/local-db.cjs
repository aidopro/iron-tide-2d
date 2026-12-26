// Node >=22.13, SQLite in memory. Use real migrations, batched writes and
// prepared statements without touching a production ranking or profile.
const fs=require('node:fs'),path=require('node:path'),{DatabaseSync}=require('node:sqlite')
function testDB(){
 const raw=new DatabaseSync(':memory:'),dir=path.resolve(__dirname,'../drizzle')
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.sql')).sort())raw.exec(fs.readFileSync(dir+'/'+f,'utf8'))
 return {raw,prepare(sql){
  const s=raw.prepare(sql)
  return {args:[],bind(...items){this.args=items;return this},
   first(){return s.get(...this.args)||null},
   all(){return {results:s.all(...this.args)}},
   run(){return {meta:s.run(...this.args)}}}
 },batch(q){
  raw.exec('BEGIN IMMEDIATE')
  try{const rows=q.map(x=>x.all());raw.exec('COMMIT');return rows}
  catch(e){raw.exec('ROLLBACK');throw e}
 }}
}
module.exports={testDB}
