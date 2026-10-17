// Fetch the controls and optional renderer in parallel while the intro is visible.
async function loadRenderer() {
  try {
    const context = document.createElement('canvas').getContext('webgl2')
    if (!context) return null
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return await import('./adventureScene')
  } catch {
    // A blocked context or failed 3D download still leaves the flat track playable.
    return null
  }
}

export async function loadSky() {
  const [{ ThreeGame }, graphics] = await Promise.all([import('./ThreeGames'), loadRenderer()])
  return function SkyDash() {
    return <ThreeGame graphics={graphics}/>
  }
}
