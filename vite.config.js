import {VitePWA} from 'vite-plugin-pwa'
export default {build:{target:'esnext',rollupOptions:{output:{manualChunks:{three:['three']}}}},plugins:[VitePWA({registerType:'autoUpdate',manifest:{
 name:'Nosso jardim',short_name:'Jardim',lang:'pt-BR',theme_color:'#faf2df',background_color:'#faf2df',display:'standalone',
 icons:[192,512].map(n=>({src:'/'+n+'.png',sizes:n+'x'+n,type:'image/png'}))
},workbox:{importScripts:['/push-sw.js'],maximumFileSizeToCacheInBytes:4*1024*1024,globPatterns:['**/*.{js,html,css,svg,png,woff2}']}})]}
