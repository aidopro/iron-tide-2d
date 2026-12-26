import {handleWorld} from './world.mjs'
import {handleRoom} from './rooms.mjs'

export default {
 fetch(request, env){
  const path=new URL(request.url).pathname
  if(path==='/api/world'){
   // A public static host cannot authenticate an inbound account header.
   // This portable entry uses guest sessions unless a trusted proxy adds identity.
   const headers=new Headers(request.headers)
   headers.delete('oai-authenticated-user-id')
   return handleWorld(new Request(request,{headers}),env.DB)
  }
  if(path==='/api/friends')return handleRoom(request,env.DB)
  return env.ASSETS.fetch(request)
 }
}
