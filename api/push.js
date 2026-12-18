import * as blob from '@vercel/blob'
import {pushService} from '../push-service.js'

export default {fetch:pushService(blob).fetch}
