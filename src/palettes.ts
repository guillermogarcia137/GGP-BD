import web3dPalettes from './web3dPalettes.json'

export const palettes3d = new Map(web3dPalettes.map(palette=>[palette.id,palette]))
export const paletteGroups = new Map<string,typeof web3dPalettes>()
for(const palette of web3dPalettes){
  const group = paletteGroups.get(palette.group) ?? []
  group.push(palette)
  paletteGroups.set(palette.group,group)
}
const lightLegacy = new Set(['light','sand','ice','lavender','rose','paper','mint'])

function foreground(hex:string) {
  const values = (hex.length===4?hex.slice(1).split('').map(v=>v+v):hex.slice(1).match(/../g)!).map(value=>{
    const v = parseInt(value,16)/255
    return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4
  })
  const luminance = values[0]*0.2126+values[1]*0.7152+values[2]*0.0722
  return luminance>0.179?'#000':'#fff'
}

export function applyPalette(root:HTMLElement, id:string) {
  const palette = palettes3d.get(id)
  const light = palette?palette.mode==='light':lightLegacy.has(id)
  const colors:Record<string,string|undefined> = {
    bg:palette?.bg,surface:palette?.surface,text:palette?.text,muted:palette?.muted,edge:palette?.edge,accent:palette?.accent,
    raised:palette&&'color-mix(in srgb, '+palette.surface+' 87%, '+palette.text+')',
    action:palette?.accent,'on-action':palette&&foreground(palette.accent),
    danger:palette&&(light?'#a92d43':'#ffb6bc')
  }
  for(const [name,value] of Object.entries(colors)){
    if(value)root.style.setProperty('--'+name,value)
    else root.style.removeProperty('--'+name)
  }
  root.style.colorScheme=light?'light':'dark'
  root.dataset.theme=id
  root.dataset.colorMode=light?'light':'dark'
  return light
}
