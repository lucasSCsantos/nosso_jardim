import * as blob from '@vercel/blob'
import {waitUntil} from '@vercel/functions'
import {pushService} from './push-service.js'

const push=pushService(blob)

// Chame somente após confirmar a gravação do evento.
export function notify(event,context){
 const delivery=push.notify(event,context).catch(()=>console.warn('Falha ao processar push',event))
 waitUntil(delivery)
}
