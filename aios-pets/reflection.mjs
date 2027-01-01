import * as T from './vendor.mjs?v=r13a';

// The renderer's antialias flag only covers the canvas, not off-screen ice.
// Resolve reflected geometry to premultiplied linear RGBA before the ice pass.
export function createReflection(renderer, low) {
  const gl = renderer.getContext();
  const levels = format => gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES);
  let samples = 0;
  if (!low && renderer.capabilities.maxSamples > 1) {
    const depth = levels(gl.DEPTH_COMPONENT24);
    for (const n of levels(gl.RGBA8)) {
      if (n <= 4 && depth.includes(n)) samples = Math.max(samples,n);
    }
  }
  const target = new T.WebGLRenderTarget(1,1,{
    samples, generateMipmaps:false, resolveDepthBuffer:false, resolveStencilBuffer:false
  });
  target.texture.name = 'Ice reflection';
  return target;
}

export function fitReflection(target,pixels,low) {
  // Limit MSAA memory independently of device pixel ratio and CSS size.
  const limit = low ? 565000 : 1474560;
  const scale = Math.min(low ? .86 : 1, Math.sqrt(limit/(pixels.x*pixels.y)));
  target.setSize(Math.ceil(pixels.x*scale),Math.ceil(pixels.y*scale));
}
