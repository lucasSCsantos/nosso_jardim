import * as blob from '@vercel/blob'
import {sharedAlbum} from '../shared-album.js'
import {notify} from '../notifications-server.js'

export default sharedAlbum(blob,notify)
