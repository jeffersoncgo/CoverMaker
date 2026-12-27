// Effect Registry - All available effect types and their params
// Use this to populate the select and to render the effect subgroups

const EFFECTS_REGISTRY = {
  blur: {
    name: 'Blur',
    params: [
      // Expanded blur range for more intense effect where desired
      { key: 'amount', label: 'Blur Amount', type: 'range', min: 0, max: 100, step: 1, default: 5 },
      // 'Classic' draws the blurred image over the sharp one (how this effect always looked: the sharp image shows
      // through the soft borders). 'Extend Edges' repeats the border pixels outward before blurring, so the
      // whole frame is evenly blurred, with no sharp halo and no transparent border.
      { key: 'edges', label: 'Edges', type: 'select', options: ['Classic', 'Extend Edges'], default: 'Classic' }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const amount = params.amount ?? 0;
      if (params.edges === 'Extend Edges' && amount > 0) {
        const w = canvas.width, h = canvas.height;
        const pad = Math.ceil(amount * 3);
        const padded = createCanvas(w + pad * 2, h + pad * 2);
        const pCtx = padded.getContext('2d');
        pCtx.drawImage(canvas, pad, pad);
        // stretch the outermost row/column of pixels into the padding (sides, then corners)
        pCtx.drawImage(canvas, 0, 0, w, 1, pad, 0, w, pad);
        pCtx.drawImage(canvas, 0, h - 1, w, 1, pad, pad + h, w, pad);
        pCtx.drawImage(canvas, 0, 0, 1, h, 0, pad, pad, h);
        pCtx.drawImage(canvas, w - 1, 0, 1, h, pad + w, pad, pad, h);
        pCtx.drawImage(canvas, 0, 0, 1, 1, 0, 0, pad, pad);
        pCtx.drawImage(canvas, w - 1, 0, 1, 1, pad + w, 0, pad, pad);
        pCtx.drawImage(canvas, 0, h - 1, 1, 1, 0, pad + h, pad, pad);
        pCtx.drawImage(canvas, w - 1, h - 1, 1, 1, pad + w, pad + h, pad, pad);
        const blurred = createCanvas(padded.width, padded.height);
        const bCtx = blurred.getContext('2d');
        bCtx.filter = `blur(${amount}px)`;
        bCtx.drawImage(padded, 0, 0);
        ctx.save();
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(blurred, pad, pad, w, h, 0, 0, w, h);
        ctx.restore();
        return { canvas, ctx, abortSignal }
      }
      ctx.save();
      ctx.filter = `blur(${amount}px)`;
      ctx.drawImage(canvas, 0, 0);
      ctx.restore();
      return { canvas, ctx, abortSignal }
    }
  },
  grayscale: {
    name: 'Grayscale',
    params: [
      { key: 'amount', label: 'Grayscale', type: 'range', min: 0, max: 1, step: 0.05, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      ctx.save();
      ctx.filter = `grayscale(${params.amount ?? 0})`;
      ctx.drawImage(canvas, 0, 0);
      ctx.restore();
      return { canvas, ctx, abortSignal }
    }
  },
  invert: {
    name: 'Invert',
    params: [
      { key: 'amount', label: 'Invert', type: 'range', min: 0, max: 1, step: 0.05, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      ctx.save();
      ctx.filter = `invert(${params.amount ?? 0})`;
      ctx.drawImage(canvas, 0, 0);
      ctx.restore();
      return { canvas, ctx, abortSignal }
    }
  },
  brightness: {
    name: 'Brightness',
    params: [
      // Expanded brightness range for stronger adjustments
      { key: 'amount', label: 'Brightness', type: 'range', min: 0, max: 4, step: 0.1, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      ctx.save();
      ctx.filter = `brightness(${params.amount ?? 1})`;
      ctx.drawImage(canvas, 0, 0);
      ctx.restore();
      return { canvas, ctx, abortSignal }
    }
  },
  contrast: {
    name: 'Contrast',
    params: [
      { key: 'amount', label: 'Contrast', type: 'range', min: 0, max: 3, step: 0.05, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      ctx.save();
      ctx.filter = `contrast(${params.amount ?? 1})`;
      ctx.drawImage(canvas, 0, 0);
      ctx.restore();
      return { canvas, ctx, abortSignal }
    }
  },
  saturate: {
    name: 'Saturate',
    params: [
      { key: 'amount', label: 'Saturate', type: 'range', min: 0, max: 3, step: 0.05, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      ctx.save();
      ctx.filter = `saturate(${params.amount ?? 1})`;
      ctx.drawImage(canvas, 0, 0);
      ctx.restore();
      return { canvas, ctx, abortSignal }
    }
  },
  sepia: {
    name: 'Sepia',
    params: [
      { key: 'amount', label: 'Sepia', type: 'range', min: 0, max: 1, step: 0.05, default: 0 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      ctx.save();
      ctx.filter = `sepia(${params.amount ?? 0})`;
      ctx.drawImage(canvas, 0, 0);
      ctx.restore();
      return { canvas, ctx, abortSignal }
    }
  },
  hueRotate: {
    name: 'Hue Rotate',
    params: [
      { key: 'angle', label: 'Hue Angle', type: 'range', min: 0, max: 360, step: 1, default: 0 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      ctx.save();
      ctx.filter = `hue-rotate(${params.angle ?? 0}deg)`;
      ctx.drawImage(canvas, 0, 0);
      ctx.restore();
      return { canvas, ctx, abortSignal }
    }
  },
  vignette: {
    name: 'Vignette',
    params: [
      { key: 'intensity', label: 'Intensity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.5 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const { intensity = 0.5 } = params;
      // Draw vignette on top using radial gradient
      const grad = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * 0.8);
      grad.addColorStop(0, `rgba(0,0,0,0)`);
      grad.addColorStop(1, `rgba(0,0,0,${Math.min(0.95, Math.max(0, intensity))})`);
      ctx.save();
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
      return { canvas, ctx, abortSignal }
    }
  },
  overlay: {
    name: 'Overlay',
    params: [
      { key: 'startColor', label: 'Color', type: 'color', default: '#000000', group: 'Start' },
      { key: 'startOpacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.5, group: 'Start' },
      { key: 'endColor', label: 'Color', type: 'color', default: '#000000', group: 'End' },
      { key: 'endOpacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.9, group: 'End' }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const startColor = params.startColor ?? '#000000';
      const endColor = params.endColor ?? '#000000';
      const startOpacity = parseFloat(params.startOpacity ?? 0.5);
      const endOpacity = parseFloat(params.endOpacity ?? 0.9);
      const startRGB = hexToRgb(startColor);
      const endRGB = hexToRgb(endColor);
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, `rgba(${startRGB.r}, ${startRGB.g}, ${startRGB.b}, ${startOpacity})`);
      gradient.addColorStop(1, `rgba(${endRGB.r}, ${endRGB.g}, ${endRGB.b}, ${endOpacity})`);
      ctx.save();
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
      return { canvas, ctx, abortSignal }
    }
  },
  scale: {
    name: 'Scale',
    params: [
      { key: 'scaleX', label: 'Scale X', type: 'range', min: 0.01, max: 2, step: 0.01, default: 0.95 },
      { key: 'scaleY', label: 'Scale Y', type: 'range', min: 0.01, max: 2, step: 0.01, default: 0.95 },
      { key: 'offsetX', label: 'Offset X', type: 'range', min: -2000, max: 2000, step: 1, default: 0 },
      { key: 'offsetY', label: 'Offset Y', type: 'range', min: -2000, max: 2000, step: 1, default: 0 },
      { key: 'backgroundColor', label: 'Background Color', type: 'color', default: '#000000', group: 'Background' },
      { key: 'backgroundOpacity', label: 'Background Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 1, group: 'Background' }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const fullW = canvas.width;
      const fullH = canvas.height;
      const scaleX = Math.max(0.01, Math.min(2, parseFloat(params.scaleX ?? 0.95)));
      const scaleY = Math.max(0.01, Math.min(2, parseFloat(params.scaleY ?? 0.95)));
      const offsetX = params.offsetX ?? 0;
      const offsetY = params.offsetY ?? 0;
      const bgColor = params.backgroundColor ?? '#000000';
      const bgOpacity = parseFloat(params.backgroundOpacity ?? 0);

      // Create a temporary canvas holding the current content
      const temp = document.createElement('canvas');
      temp.width = fullW;
      temp.height = fullH;
      const tctx = temp.getContext('2d');
      tctx.drawImage(canvas, 0, 0);

      // Destination size
      const dw = Math.round(fullW * scaleX);
      const dh = Math.round(fullH * scaleY);

      // Destination position (centered plus optional offsets)
      const dx = Math.round((fullW - dw) / 2 + offsetX);
      const dy = Math.round((fullH - dh) / 2 + offsetY);

      ctx.save();
      // Optionally paint background first
      if (bgOpacity > 0) {
        ctx.fillStyle = `rgba(${hexToRgb(bgColor).r}, ${hexToRgb(bgColor).g}, ${hexToRgb(bgColor).b}, ${Math.max(0, Math.min(1, bgOpacity))})`;
        ctx.fillRect(0, 0, fullW, fullH);
      } else {
        // Clear existing content to avoid layering (keep alpha) before drawing scaled content
        ctx.clearRect(0, 0, fullW, fullH);
      }

      // Use smoothing for better visual result when scaling down
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(temp, 0, 0, temp.width, temp.height, dx, dy, dw, dh);
      ctx.restore();
      return { canvas, ctx, abortSignal }
    }
  },
  sharpen: {
    name: 'Sharpen',
    params: [
      { key: 'amount', label: 'Amount', type: 'range', min: 0, max: 2, step: 0.01, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      // Convolution sharpen kernel, scaled by amount
      const amount = params.amount ?? 1;
      const w = canvas.width;
      const h = canvas.height;
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;
      const copy = new Uint8ClampedArray(data);

      // Base sharpen kernel
      const kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];

      // Blends kernel effect with original based on amount
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          let r = 0, g = 0, b = 0;
          let k = 0;
          for (let ky = -1; ky <= 1; ky++) {
            for (let kx = -1; kx <= 1; kx++) {
              const ix = x + kx;
              const iy = y + ky;
              const idx = (iy * w + ix) * 4;
              const kval = kernel[k++] || 0;
              r += copy[idx + 0] * kval;
              g += copy[idx + 1] * kval;
              b += copy[idx + 2] * kval;
            }
          }
          const idx = (y * w + x) * 4;
          // Mix original and sharpened based on amount
          data[idx + 0] = Math.max(0, Math.min(255, (copy[idx + 0] * (1 - amount)) + (r * amount)));
          data[idx + 1] = Math.max(0, Math.min(255, (copy[idx + 1] * (1 - amount)) + (g * amount)));
          data[idx + 2] = Math.max(0, Math.min(255, (copy[idx + 2] * (1 - amount)) + (b * amount)));
        }
      }
      ctx.putImageData(imageData, 0, 0);
      return { canvas, ctx, abortSignal }
    }
  },
  reflection: {
    name: 'Reflection',
    params: [
      // GEOMETRY / PERSPECTIVE
      { key: 'scaleY', label: 'Scale', type: 'range', min: 0.1, max: 1, step: 0.01, default: 0.75, group: 'Perspective' },
      { key: 'skewX', label: 'Skew X', type: 'range', min: -2, max: 2, step: 0.01, default: 0, group: 'Perspective' },

      // POSITIONING
      { key: 'trim', label: 'Trim Bottom', type: 'range', min: 0, max: 0.5, step: 0.001, default: 0 },
      { key: 'size', label: 'Size', type: 'range', min: 0.05, max: 1, step: 0.01, default: 0.5 },

      // OFFSETS
      { key: 'offsetX', label: 'Offset X', type: 'range', min: -2000, max: 2000, step: 1, default: 0 },
      { key: 'offset', label: 'Offset Y', type: 'range', min: -2000, max: 2000, step: 1, default: -327 },

      // STYLE
      { key: 'opacity', label: 'Start Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.5 },
      { key: 'blur', label: 'Blur', type: 'range', min: 0, max: 20, step: 1, default: 2 },
      { key: 'fadeStart', label: 'Fade Start', type: 'range', min: 0, max: 1, step: 0.01, default: 0 },
      { key: 'fadeEnd', label: 'Fade End', type: 'range', min: 0, max: 1, step: 0.01, default: 1 },
    ],

    apply: (ctx, canvas, params, abortSignal) => {
      // 1. Get Parameters
      const fullW = canvas.width;
      const fullH = canvas.height;

      const trimRatio = params.trim ?? 0;
      const sizeRatio = params.size ?? 0.5;

      const offsetY = params.offset ?? -327;
      const offsetX = params.offsetX ?? 0;

      const opacity = params.opacity ?? 0.5;
      const blur = params.blur ?? 2;
      const fadeStart = params.fadeStart ?? 0;
      const fadeEnd = params.fadeEnd ?? 1;

      const scaleY = params.scaleY ?? 0.75;
      const skewX = params.skewX ?? 0;

      // 2. Calculate Geometry
      const reflectionH = Math.round(fullH * sizeRatio);
      const trimPixels = Math.round(fullH * trimRatio);

      // --- NEW LOGIC: Calculate Skew Bounding Box ---
      // How many pixels will the bottom shift horizontally?
      // (Height * Skew Factor) gives the displacement.
      const skewDisplacement = reflectionH * (skewX * 2);

      // We need extra canvas width to hold this displacement
      const extraWidth = Math.abs(skewDisplacement);

      // If we skew Left (negative), we need to start drawing further to the Right
      // to prevent pixels from falling into x < 0.
      const originShiftX = skewX < 0 ? extraWidth : 0;
      // ---------------------------------------------

      const sourceHeightNeeded = reflectionH / scaleY;
      let sy = (fullH - trimPixels) - sourceHeightNeeded;
      let sh = sourceHeightNeeded;
      let dyAdjustment = 0;

      if (sy < 0) {
        const overflow = Math.abs(sy);
        dyAdjustment = overflow * scaleY;
        sh = sh + sy;
        sy = 0;
      }

      if (reflectionH <= 0 || sh <= 0) return;

      // 3. Create the "Stamp" (Now Wider!)
      const temp = document.createElement('canvas');
      temp.width = fullW + extraWidth; // EXPANDED WIDTH
      temp.height = reflectionH;
      const tctx = temp.getContext('2d');

      // 4. Draw Distorted Reflection
      tctx.save();

      // Shift the Origin so the skewed image sits safely inside our expanded canvas
      tctx.translate(originShiftX, 0);

      // Apply Transforms
      tctx.translate(0, reflectionH);
      tctx.scale(1, -1);
      tctx.scale(1, scaleY);
      tctx.transform(1, 0, skewX, 1, 0, 0);

      tctx.drawImage(
        canvas,
        0, sy, fullW, sh,
        0, dyAdjustment, fullW, sh
      );
      tctx.restore();

      // 5. Apply Gradient Mask
      tctx.save();
      tctx.globalCompositeOperation = 'destination-in';
      const grad = tctx.createLinearGradient(0, 0, 0, reflectionH);

      grad.addColorStop(0, `rgba(0,0,0,${opacity})`);
      if (fadeStart > 0) grad.addColorStop(Math.min(1, fadeStart), `rgba(0,0,0,${opacity})`);
      grad.addColorStop(Math.min(1, Math.max(fadeStart, fadeEnd)), `rgba(0,0,0,0)`);

      tctx.fillStyle = grad;
      // Fill the ENTIRE new width
      tctx.fillRect(0, 0, temp.width, reflectionH);
      tctx.restore();

      // 6. Final Draw to Main Canvas
      ctx.save();
      if (blur > 0) ctx.filter = `blur(${blur}px)`;

      // We must SUBTRACT the originShiftX from the destination X.
      // Why? If we skewed left, we shifted the image +100px inside the temp canvas to save it.
      // To align it back with the original image, we draw the temp canvas at -100px.
      ctx.drawImage(temp, offsetX - originShiftX, fullH + offsetY);

      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },
  flip: {
    name: 'Flip',
    params: [
      { key: 'horizontal', label: 'Horizontal', type: 'checkbox', default: true },
      { key: 'vertical', label: 'Vertical', type: 'checkbox', default: false }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const horizontal = params.horizontal ?? true;
      const vertical = params.vertical ?? false;
      ctx.save();
      ctx.translate(horizontal ? canvas.width : 0, vertical ? canvas.height : 0);
      ctx.scale(horizontal ? -1 : 1, vertical ? -1 : 1);
      ctx.drawImage(canvas, 0, 0);
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },
  // 1. Pixelate Filter
  pixelate: {
    name: 'Pixelate',
    params: [
      { key: 'pixelSize', label: 'Size', type: 'range', min: 1, max: 64, step: 1, default: 8 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const psize = Math.max(1, Math.round(params.pixelSize ?? 8));
      const w = ctx.canvas.width;
      const h = ctx.canvas.height;

      // Calculate scaled dimensions (Downscaling)
      const sw = Math.ceil(w / psize);
      const sh = Math.ceil(h / psize);

      // Create a small buffer
      const tmp = document.createElement('canvas');
      tmp.width = sw;
      tmp.height = sh;
      const tctx = tmp.getContext('2d');

      // Draw source to small buffer (Pixelation happens here)
      tctx.imageSmoothingEnabled = false;
      tctx.drawImage(ctx.canvas, 0, 0, w, h, 0, 0, sw, sh);

      // Draw small buffer back to main context (Upscaling)
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(tmp, 0, 0, sw, sh, 0, 0, w, h);
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  // 2. Scanlines Filter
  // Dark (or tinted) strip that fades at both sides, to seat a title between images
  band: {
    name: 'Color Band',
    params: [
      { key: 'direction', label: 'Direction', type: 'select', options: ['Horizontal', 'Vertical'], default: 'Horizontal' },
      { key: 'color', label: 'Color', type: 'color', default: '#000000' },
      { key: 'position', label: 'Position %', type: 'range', min: 0, max: 100, step: 1, default: 50 },
      { key: 'size', label: 'Size %', type: 'range', min: 1, max: 100, step: 1, default: 25 },
      { key: 'fade', label: 'Fade %', type: 'range', min: 0, max: 100, step: 1, default: 15 },
      { key: 'opacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.85 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const vertical = params.direction === 'Vertical';
      const total = vertical ? canvas.width : canvas.height;
      const { r, g, b } = hexToRgb(params.color ?? '#000000');
      const opacity = clamp(Number(params.opacity ?? 0.85), 0, 1);
      const middle = total * Number(params.position ?? 50) / 100;
      const half = total * Number(params.size ?? 25) / 200;
      const fade = Math.max(1, total * Number(params.fade ?? 15) / 100);
      const from = middle - half - fade, to = middle + half + fade;
      const grad = vertical ? ctx.createLinearGradient(from, 0, to, 0) : ctx.createLinearGradient(0, from, 0, to);
      const edge = fade / (to - from);
      for (let i = 0; i <= 8; i++) {
        const k = i / 8, a = k * k * (3 - 2 * k) * opacity;
        grad.addColorStop(edge * k, `rgba(${r}, ${g}, ${b}, ${a})`);
        grad.addColorStop(1 - edge * k, `rgba(${r}, ${g}, ${b}, ${a})`);
      }
      ctx.save();
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  colorGlow: {
    name: 'Color Glow',
    params: [
      { key: 'color', label: 'Color', type: 'color', default: '#ff1a1a' },
      { key: 'posX', label: 'Position X %', type: 'range', min: 0, max: 100, step: 1, default: 50 },
      { key: 'posY', label: 'Position Y %', type: 'range', min: 0, max: 100, step: 1, default: 50 },
      { key: 'width', label: 'Width %', type: 'range', min: 5, max: 200, step: 1, default: 80 },
      { key: 'height', label: 'Height %', type: 'range', min: 5, max: 200, step: 1, default: 60 },
      { key: 'opacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.7 },
      { key: 'blend', label: 'Blend', type: 'select', options: ['Normal', 'Screen', 'Overlay', 'Soft Light'], default: 'Screen' }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const { r, g, b } = hexToRgb(params.color ?? '#ff1a1a');
      const rx = Math.max(1, canvas.width * Number(params.width ?? 80) / 200);
      const ry = Math.max(1, canvas.height * Number(params.height ?? 60) / 200);
      ctx.save();
      ctx.globalAlpha = clamp(Number(params.opacity ?? 0.7), 0, 1);
      ctx.globalCompositeOperation = { 'Screen': 'screen', 'Overlay': 'overlay', 'Soft Light': 'soft-light' }[params.blend ?? 'Screen'] || 'source-over';
      ctx.translate(canvas.width * Number(params.posX ?? 50) / 100, canvas.height * Number(params.posY ?? 50) / 100);
      ctx.scale(rx, ry);
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      for (let i = 0; i <= 10; i++) {
        const k = 1 - i / 10;
        grad.addColorStop(i / 10, `rgba(${r}, ${g}, ${b}, ${k * k * (3 - 2 * k)})`);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  particles: {
    name: 'Particles',
    params: [
      { key: 'kind', label: 'Type', type: 'select', options: ['Embers', 'Stars', 'Sparkles', 'Dust', 'Rain', 'Snow', 'Sparks', 'Bokeh', 'Petals', 'Bats'], default: 'Embers' },
      { key: 'color', label: 'Color', type: 'color', default: '#ff7a2a' },
      { key: 'count', label: 'Amount', type: 'range', min: 5, max: 600, step: 5, default: 90 },
      { key: 'size', label: 'Size', type: 'range', min: 0.5, max: 20, step: 0.5, default: 4 },
      { key: 'opacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.9 },
      { key: 'seed', label: 'Variation', type: 'range', min: 1, max: 100, step: 1, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const kind = params.kind ?? 'Embers';
      const rand = createSeededRandom(params.seed ?? 1) || createSeededRandom(1);
      const { r, g, b } = hexToRgb(params.color ?? '#ff7a2a');
      const tint = (a) => `rgba(${r}, ${g}, ${b}, ${a})`;
      const size = Math.max(0.25, Number(params.size ?? 4));
      const count = Math.max(0, Math.round(Number(params.count ?? 90)));
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const alpha = clamp(Number(params.opacity ?? 0.9), 0, 1);
      for (let i = 0; i < count; i++) {
        const x = rand() * canvas.width, y = rand() * canvas.height;
        const s = size * (0.3 + Math.pow(rand(), 2.5) * 1.7);
        const turn = rand(), light = 0.35 + rand() * 0.65;
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = alpha * light;
        if (kind === 'Rain') {
          ctx.rotate(0.2);
          const len = s * 14;
          const grad = ctx.createLinearGradient(0, 0, 0, len);
          grad.addColorStop(0, tint(0));
          grad.addColorStop(1, tint(0.8));
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, Math.max(0.6, s * 0.22), len);
        } else if (kind === 'Snow') {
          // The bigger the flake, the closer and the more out of focus
          const near = clamp(s / (size * 2), 0, 1);
          const flake = ctx.createRadialGradient(0, 0, 0, 0, 0, s);
          flake.addColorStop(0, tint(0.95 - near * 0.35));
          flake.addColorStop(0.75 - near * 0.45, tint(0.85 - near * 0.4));
          flake.addColorStop(1, tint(0));
          ctx.fillStyle = flake;
          ctx.fillRect(-s, -s, s * 2, s * 2);
        } else if (kind === 'Sparks') {
          // Thrown from the middle of the picture
          const a = turn * Math.PI * 2, far = Math.pow(rand(), 1.4) * 0.62 + 0.04;
          ctx.translate(canvas.width / 2 - x + Math.cos(a) * far * canvas.width, canvas.height / 2 - y + Math.sin(a) * far * canvas.height);
          ctx.rotate(Math.atan2(Math.sin(a) * canvas.height, Math.cos(a) * canvas.width) + (light - 0.65) * 0.8);
          const len = s * (3 + light * 9);
          const streak = ctx.createLinearGradient(-len, 0, 0, 0);
          streak.addColorStop(0, tint(0));
          streak.addColorStop(0.7, tint(0.9));
          streak.addColorStop(1, 'rgba(255, 250, 225, 1)');
          ctx.shadowColor = tint(1);
          ctx.shadowBlur = s * 2;
          ctx.fillStyle = streak;
          ctx.beginPath();
          ctx.moveTo(-len, 0); ctx.lineTo(0, -s * 0.3); ctx.arc(0, 0, s * 0.3, -Math.PI / 2, Math.PI / 2); ctx.closePath();
          ctx.fill();
        } else if (kind === 'Bokeh') {
          // Lights out of focus: flat discs with a brighter rim
          const disc = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 4);
          disc.addColorStop(0, tint(0.28));
          disc.addColorStop(0.82, tint(0.4));
          disc.addColorStop(0.93, tint(0.7));
          disc.addColorStop(1, tint(0));
          ctx.fillStyle = disc;
          ctx.fillRect(-s * 4, -s * 4, s * 8, s * 8);
        } else if (kind === 'Petals') {
          ctx.globalCompositeOperation = 'source-over';
          ctx.rotate(turn * Math.PI * 2);
          ctx.scale(1, 0.45 + light * 0.5);
          const p = s * 3, petal = ctx.createLinearGradient(-p, -p, p, p);
          petal.addColorStop(0, `rgb(${(r + 510) / 3 | 0}, ${(g + 510) / 3 | 0}, ${(b + 510) / 3 | 0})`);
          petal.addColorStop(0.5, tint(1));
          petal.addColorStop(1, `rgb(${r * 0.6 | 0}, ${g * 0.6 | 0}, ${b * 0.6 | 0})`);
          if (s > size) ctx.filter = `blur(${((s - size) * 0.5).toFixed(1)}px)`;
          ctx.fillStyle = petal;
          ctx.beginPath();
          ctx.moveTo(0, p);
          ctx.bezierCurveTo(-p * 1.3, p * 0.2, -p * 0.9, -p * 1.1, 0, -p * 0.7);
          ctx.bezierCurveTo(p * 0.9, -p * 1.1, p * 1.3, p * 0.2, 0, p);
          ctx.fill();
        } else if (kind === 'Bats') {
          ctx.globalCompositeOperation = 'source-over';
          ctx.rotate((turn - 0.5) * 0.9);
          ctx.fillStyle = tint(1);
          const u = s * 2;
          ctx.beginPath();
          for (const m of [-1, 1]) {
            ctx.moveTo(0, u * 0.35);
            ctx.quadraticCurveTo(m * u * 0.35, u * 0.05, m * u * 0.6, u * 0.4);
            ctx.quadraticCurveTo(m * u * 0.95, u * 0.02, m * u * 1.25, u * 0.35);
            ctx.quadraticCurveTo(m * u * 1.6, -u * 0.05, m * u * 2.1, u * 0.1);
            ctx.quadraticCurveTo(m * u * 1.7, -u * 0.75, m * u * 1.15, -u * 0.85 * (0.5 + light * 0.6));
            ctx.quadraticCurveTo(m * u * 0.75, -u * 0.3, m * u * 0.22, -u * 0.25);
            ctx.lineTo(m * u * 0.16, -u * 0.52);
            ctx.lineTo(0, -u * 0.32);
          }
          ctx.fill();
        } else {
          // Halo, then the shape itself
          const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 3);
          halo.addColorStop(0, tint(kind === 'Dust' ? 0.35 : 0.55));
          halo.addColorStop(1, tint(0));
          ctx.fillStyle = halo;
          ctx.fillRect(-s * 3, -s * 3, s * 6, s * 6);
          ctx.fillStyle = kind === 'Dust' ? tint(0.3) : '#ffffff';
          if (kind === 'Embers') {
            ctx.rotate(turn * Math.PI);
            ctx.fillStyle = tint(1);
            ctx.beginPath();
            ctx.ellipse(0, 0, s * (0.8 + turn), s * 0.45, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 255, 220, 0.7)';
            ctx.beginPath();
            ctx.ellipse(0, 0, s * 0.45, s * 0.22, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (kind === 'Sparkles') {
            const len = s * 2.6, waist = s * 0.28;
            ctx.beginPath();
            ctx.moveTo(0, -len);
            ctx.quadraticCurveTo(waist, -waist, len * 0.8, 0);
            ctx.quadraticCurveTo(waist, waist, 0, len);
            ctx.quadraticCurveTo(-waist, waist, -len * 0.8, 0);
            ctx.quadraticCurveTo(-waist, -waist, 0, -len);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, kind === 'Dust' ? s * 1.2 : s * 0.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  fog: {
    name: 'Fog',
    params: [
      { key: 'color', label: 'Color', type: 'color', default: '#c8d8e0' },
      { key: 'position', label: 'Position %', type: 'range', min: 0, max: 100, step: 1, default: 85 },
      { key: 'height', label: 'Height %', type: 'range', min: 5, max: 200, step: 1, default: 60 },
      { key: 'scale', label: 'Cloud Size', type: 'range', min: 20, max: 600, step: 5, default: 220 },
      { key: 'density', label: 'Density', type: 'range', min: 0, max: 1, step: 0.01, default: 0.6 },
      { key: 'opacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.7 },
      { key: 'seed', label: 'Variation', type: 'range', min: 1, max: 100, step: 1, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const step = 4; // fog has no fine detail
      const w = Math.ceil(canvas.width / step), h = Math.ceil(canvas.height / step);
      const { r, g, b } = hexToRgb(params.color ?? '#c8d8e0');
      const size = Math.max(5, Number(params.scale ?? 220)) / step, density = Number(params.density ?? 0.6);
      const middle = h * Number(params.position ?? 85) / 100, reach = h * Number(params.height ?? 60) / 200;
      const noise = createFractalNoise(params.seed ?? 1);
      const layer = createCanvas(w, h), lctx = layer.getContext('2d');
      const img = lctx.createImageData(w, h), out = img.data;
      for (let py = 0, o = 0; py < h; py++) {
        const band = 1 - smoothRange(0.1, 1, Math.abs(py - middle) / reach);
        for (let px = 0; px < w; px++, o += 4) {
          if (band <= 0) continue;
          const bend = noise(px / size + 9, py / size, 2) * 1.6;
          const cloud = noise(px / size + bend, (py * 1.9) / size + bend, 5);
          const light = 0.75 + cloud * 0.45;
          out[o] = clamp(r * light, 0, 255); out[o + 1] = clamp(g * light, 0, 255); out[o + 2] = clamp(b * light, 0, 255);
          out[o + 3] = 255 * band * smoothRange(0.75 - density * 0.7, 1.05 - density * 0.35, cloud);
        }
      }
      lctx.putImageData(img, 0, 0);
      ctx.save();
      ctx.globalAlpha = clamp(Number(params.opacity ?? 0.7), 0, 1);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(layer, 0, 0, w, h, 0, 0, canvas.width, canvas.height);
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  lightRays: {
    name: 'Light Rays',
    params: [
      { key: 'posX', label: 'Position X %', type: 'range', min: -50, max: 150, step: 1, default: 50 },
      { key: 'posY', label: 'Position Y %', type: 'range', min: -50, max: 150, step: 1, default: 50 },
      { key: 'color', label: 'Color', type: 'color', default: '#ffdf9a' },
      { key: 'rays', label: 'Rays', type: 'range', min: 4, max: 80, step: 1, default: 26 },
      { key: 'length', label: 'Length %', type: 'range', min: 10, max: 200, step: 1, default: 90 },
      { key: 'softness', label: 'Softness', type: 'range', min: 0, max: 1, step: 0.01, default: 0.6 },
      { key: 'opacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.7 },
      { key: 'seed', label: 'Variation', type: 'range', min: 1, max: 100, step: 1, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const step = 2;
      const w = Math.ceil(canvas.width / step), h = Math.ceil(canvas.height / step);
      const cx = w * Number(params.posX ?? 50) / 100, cy = h * Number(params.posY ?? 50) / 100;
      const rays = Number(params.rays ?? 26), soft = Number(params.softness ?? 0.6);
      const far = Math.max(w, h) * Number(params.length ?? 90) / 100;
      const { r, g, b } = hexToRgb(params.color ?? '#ffdf9a');
      const noise = createFractalNoise(params.seed ?? 1);
      // One full turn of ray brightness; both ends are blended so the turn has no seam
      const turn = new Float32Array(2048);
      for (let i = 0; i < turn.length; i++) {
        const t = i / turn.length, a = noise(t * rays, 3, 2), z = noise((t - 1) * rays + 256, 3, 2);
        turn[i] = smoothRange(0.5 - soft * 0.3, 0.52 + soft * 0.35, lerp(a, z, smoothRange(0.92, 1, t)));
      }
      const layer = createCanvas(w, h), lctx = layer.getContext('2d');
      const img = lctx.createImageData(w, h), out = img.data;
      for (let py = 0, o = 0; py < h; py++) {
        for (let px = 0; px < w; px++, o += 4) {
          const dx = px - cx, dy = py - cy, fade = 1 - Math.hypot(dx, dy) / far;
          if (fade <= 0) continue;
          const ray = turn[Math.floor((Math.atan2(dy, dx) / (Math.PI * 2) + 0.5) * 2047.99)];
          out[o] = r; out[o + 1] = g; out[o + 2] = b;
          out[o + 3] = 255 * clamp(fade * fade * (0.15 + ray), 0, 1);
        }
      }
      lctx.putImageData(img, 0, 0);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(Number(params.opacity ?? 0.7), 0, 1);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(layer, 0, 0, w, h, 0, 0, canvas.width, canvas.height);
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  // Film noir: the shadow of window blinds over the picture
  blinds: {
    name: 'Window Blinds',
    params: [
      { key: 'count', label: 'Slats', type: 'range', min: 3, max: 60, step: 1, default: 16 },
      { key: 'angle', label: 'Angle', type: 'range', min: -90, max: 90, step: 1, default: -12 },
      { key: 'thickness', label: 'Shadow Width', type: 'range', min: 0.05, max: 0.95, step: 0.01, default: 0.5 },
      { key: 'softness', label: 'Softness', type: 'range', min: 0, max: 30, step: 0.5, default: 6 },
      { key: 'color', label: 'Shadow Color', type: 'color', default: '#05070c' },
      { key: 'opacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.6 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const size = Math.hypot(canvas.width, canvas.height);
      const gap = size / Math.max(1, Number(params.count ?? 16));
      const layer = createCanvas(canvas.width, canvas.height), lctx = layer.getContext('2d');
      lctx.translate(canvas.width / 2, canvas.height / 2);
      lctx.rotate(Number(params.angle ?? -12) * Math.PI / 180);
      lctx.fillStyle = params.color ?? '#05070c';
      for (let p = -size; p < size; p += gap) lctx.fillRect(-size, p, size * 2, gap * Number(params.thickness ?? 0.5));
      ctx.save();
      ctx.globalAlpha = clamp(Number(params.opacity ?? 0.6), 0, 1);
      const soft = Number(params.softness ?? 6);
      if (soft > 0) ctx.filter = `blur(${soft}px)`;
      ctx.drawImage(layer, 0, 0);
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  speedLines: {
    name: 'Speed Lines',
    params: [
      { key: 'angle', label: 'Angle', type: 'range', min: -90, max: 90, step: 1, default: 0 },
      { key: 'color', label: 'Color', type: 'color', default: '#ffb03a' },
      { key: 'color2', label: 'Second Color', type: 'color', default: '#ff2a1a' },
      { key: 'count', label: 'Amount', type: 'range', min: 5, max: 400, step: 5, default: 90 },
      { key: 'length', label: 'Length %', type: 'range', min: 5, max: 150, step: 1, default: 55 },
      { key: 'width', label: 'Width', type: 'range', min: 0.5, max: 30, step: 0.5, default: 4 },
      { key: 'position', label: 'Position %', type: 'range', min: 0, max: 100, step: 1, default: 50 },
      { key: 'area', label: 'Height %', type: 'range', min: 5, max: 200, step: 1, default: 100 },
      { key: 'opacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.8 },
      { key: 'seed', label: 'Variation', type: 'range', min: 1, max: 100, step: 1, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const rand = createSeededRandom(params.seed ?? 1) || createSeededRandom(1);
      const W = canvas.width, H = canvas.height;
      const colors = [hexToRgb(params.color ?? '#ffb03a'), hexToRgb(params.color2 ?? '#ff2a1a')];
      ctx.save();
      ctx.translate(W / 2, H * Number(params.position ?? 50) / 100);
      ctx.rotate(Number(params.angle ?? 0) * Math.PI / 180);
      ctx.globalCompositeOperation = 'screen';
      const opacity = clamp(Number(params.opacity ?? 0.8), 0, 1);
      for (let i = 0; i < Number(params.count ?? 90); i++) {
        const { r, g, b } = colors[rand() < 0.5 ? 0 : 1];
        const len = W * Number(params.length ?? 55) / 100 * (0.3 + rand() * 0.9);
        const thick = Number(params.width ?? 4) * (0.25 + Math.pow(rand(), 3) * 1.8);
        const x = (rand() - 0.5) * W * 1.5 - len / 2;
        const y = (rand() + rand() - 1) * H * Number(params.area ?? 100) / 200;
        const grad = ctx.createLinearGradient(x, 0, x + len, 0);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
        grad.addColorStop(0.75, `rgba(${r}, ${g}, ${b}, 0.75)`);
        grad.addColorStop(0.95, 'rgba(255, 250, 235, 0.95)');
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        ctx.globalAlpha = opacity * (0.3 + rand() * 0.7);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(x + len / 2, y, len / 2, thick / 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  synthwave: {
    name: 'Synthwave Sun & Grid',
    params: [
      { key: 'horizon', label: 'Horizon %', type: 'range', min: 10, max: 95, step: 1, default: 68 },
      { key: 'sun', label: 'Sun Size %', type: 'range', min: 0, max: 120, step: 1, default: 62 },
      { key: 'sunTop', label: 'Sun Top', type: 'color', default: '#ffe45a' },
      { key: 'sunBottom', label: 'Sun Bottom', type: 'color', default: '#ff2a9a' },
      { key: 'grid', label: 'Grid Color', type: 'color', default: '#ff3ad0' },
      { key: 'ground', label: 'Ground Color', type: 'color', default: '#12042a' },
      { key: 'lines', label: 'Grid Lines', type: 'range', min: 6, max: 60, step: 1, default: 26 },
      { key: 'glow', label: 'Glow', type: 'range', min: 0, max: 40, step: 1, default: 12 },
      { key: 'opacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const W = canvas.width, H = canvas.height, y0 = H * Number(params.horizon ?? 68) / 100;
      const glow = Number(params.glow ?? 12), R = Math.min(W, H) * Number(params.sun ?? 62) / 200;
      const layer = createCanvas(W, H), lctx = layer.getContext('2d');
      if (R > 0) {
        const sun = createCanvas(W, H), sctx = sun.getContext('2d'), cy = y0 - R * 0.45;
        const grad = sctx.createLinearGradient(0, cy - R, 0, cy + R);
        grad.addColorStop(0, params.sunTop ?? '#ffe45a');
        grad.addColorStop(0.75, params.sunBottom ?? '#ff2a9a');
        sctx.fillStyle = grad;
        sctx.beginPath();
        sctx.arc(W / 2, cy, R, 0, Math.PI * 2);
        sctx.fill();
        // Slits, wider towards the horizon
        for (let i = 0; i < 7; i++) sctx.clearRect(0, cy - R * 0.1 + i * R * 0.19, W, R * (0.018 + i * 0.012));
        lctx.shadowColor = params.sunBottom ?? '#ff2a9a';
        lctx.shadowBlur = glow * 5;
        lctx.drawImage(sun, 0, 0);
        lctx.shadowBlur = 0;
      }
      const land = lctx.createLinearGradient(0, y0, 0, H);
      land.addColorStop(0, params.ground ?? '#12042a');
      land.addColorStop(1, '#050010');
      lctx.fillStyle = land;
      lctx.fillRect(0, y0, W, H - y0);
      lctx.save();
      lctx.beginPath();
      lctx.rect(0, y0 - 2, W, H - y0 + 2);
      lctx.clip();
      const mesh = createCanvas(W, H), mctx = mesh.getContext('2d');
      mctx.strokeStyle = params.grid ?? '#ff3ad0';
      const lines = Number(params.lines ?? 26);
      for (let i = -lines; i <= lines; i++) {
        mctx.lineWidth = 2.5;
        mctx.beginPath();
        mctx.moveTo(W / 2 + i * (W / lines) * 0.9, y0);
        mctx.lineTo(W / 2 + i * (W / lines) * 7, H + (H - y0) * 0.2);
        mctx.stroke();
      }
      for (let i = 0; i < 16; i++) {
        const t = i / 15;
        mctx.lineWidth = 1.5 + t * 3.5;
        mctx.beginPath();
        mctx.moveTo(0, y0 + Math.pow(t, 2.3) * (H - y0));
        mctx.lineTo(W, y0 + Math.pow(t, 2.3) * (H - y0));
        mctx.stroke();
      }
      if (glow > 0) { lctx.filter = `blur(${glow * 0.6}px)`; lctx.drawImage(mesh, 0, 0); lctx.filter = 'none'; }
      lctx.drawImage(mesh, 0, 0);
      const line = lctx.createLinearGradient(0, y0 - 2, 0, y0 + 8 + glow);
      line.addColorStop(0, '#ffffff');
      line.addColorStop(0.3, params.grid ?? '#ff3ad0');
      line.addColorStop(1, 'rgba(0, 0, 0, 0)');
      lctx.fillStyle = line;
      lctx.fillRect(0, y0 - 2, W, 10 + glow);
      lctx.restore();
      ctx.save();
      ctx.globalAlpha = clamp(Number(params.opacity ?? 1), 0, 1);
      ctx.drawImage(layer, 0, 0);
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  explosion: {
    name: 'Explosion',
    params: [
      { key: 'posX', label: 'Position X %', type: 'range', min: 0, max: 100, step: 1, default: 50 },
      { key: 'posY', label: 'Position Y %', type: 'range', min: 0, max: 100, step: 1, default: 55 },
      { key: 'width', label: 'Width %', type: 'range', min: 5, max: 200, step: 1, default: 80 },
      { key: 'height', label: 'Height %', type: 'range', min: 5, max: 200, step: 1, default: 70 },
      { key: 'color', label: 'Fire Color', type: 'color', default: '#ff6a10' },
      { key: 'core', label: 'Center Color', type: 'color', default: '#ffe9a8' },
      { key: 'smoke', label: 'Smoke', type: 'range', min: 0, max: 1, step: 0.01, default: 0.5 },
      { key: 'detail', label: 'Cloud Size', type: 'range', min: 10, max: 300, step: 5, default: 90 },
      { key: 'opacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.95 },
      { key: 'seed', label: 'Variation', type: 'range', min: 1, max: 100, step: 1, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const step = 2; // half size is enough for something this soft
      const w = Math.ceil(canvas.width / step), h = Math.ceil(canvas.height / step);
      const cx = w * Number(params.posX ?? 50) / 100, cy = h * Number(params.posY ?? 55) / 100;
      const rx = w * Number(params.width ?? 80) / 200, ry = h * Number(params.height ?? 70) / 200;
      const size = Math.max(4, Number(params.detail ?? 90) / step), smoke = Number(params.smoke ?? 0.5);
      const fire = hexToRgb(params.color ?? '#ff6a10'), core = hexToRgb(params.core ?? '#ffe9a8');
      const noise = createFractalNoise(params.seed ?? 1);
      const layer = createCanvas(w, h), lctx = layer.getContext('2d');
      const img = lctx.createImageData(w, h), out = img.data;
      for (let py = 0, o = 0; py < h; py++) {
        for (let px = 0; px < w; px++, o += 4) {
          const far = Math.hypot((px - cx) / rx, (py - cy) / ry);
          if (far > 1.6) continue;
          const bend = noise(px / size + 7, py / size + 3, 2) * 0.6;
          const cloud = Math.abs(noise(px / size + bend, py / size - bend, 6) * 2 - 1); // rounded billows with dark folds
          const heat = 1.12 - far + (noise(px / (size * 1.6), py / (size * 1.6), 3) - 0.5) * 1.3 + (cloud - 0.25) * 0.55;
          if (heat <= 0) continue;
          const f = smoothRange(0.12, 0.6, heat), c = smoothRange(0.55, 1.15, heat);
          const dark = (0.2 + 0.8 * f) * (0.5 + smoothRange(0, 0.45, cloud) * 0.6);
          out[o] = clamp(lerp(lerp(26, fire.r, f), core.r, c) * dark, 0, 255);
          out[o + 1] = clamp(lerp(lerp(18, fire.g, f), core.g, c) * dark, 0, 255);
          out[o + 2] = clamp(lerp(lerp(16, fire.b, f), core.b, c) * dark, 0, 255);
          out[o + 3] = 255 * smoothRange(0, 0.45, heat) * lerp(f, 1, smoke);
        }
      }
      lctx.putImageData(img, 0, 0);
      ctx.save();
      ctx.globalAlpha = clamp(Number(params.opacity ?? 0.95), 0, 1);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(layer, 0, 0, canvas.width, canvas.height);
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  comicBurst: {
    name: 'Comic Burst',
    params: [
      { key: 'posX', label: 'Position X %', type: 'range', min: 0, max: 100, step: 1, default: 50 },
      { key: 'posY', label: 'Position Y %', type: 'range', min: 0, max: 100, step: 1, default: 50 },
      { key: 'width', label: 'Width %', type: 'range', min: 10, max: 150, step: 1, default: 66 },
      { key: 'height', label: 'Height %', type: 'range', min: 10, max: 150, step: 1, default: 80 },
      { key: 'points', label: 'Points', type: 'range', min: 6, max: 50, step: 1, default: 22 },
      { key: 'spike', label: 'Point Length', type: 'range', min: 0.05, max: 0.7, step: 0.01, default: 0.34 },
      { key: 'color', label: 'Center Color', type: 'color', default: '#fff8dc' },
      { key: 'middle', label: 'Middle Color', type: 'color', default: '#ffd21a' },
      { key: 'outer', label: 'Outer Color', type: 'color', default: '#ff7a1a' },
      { key: 'border', label: 'Line Color', type: 'color', default: '#14100c' },
      { key: 'line', label: 'Line Width', type: 'range', min: 0, max: 30, step: 1, default: 10 },
      { key: 'dots', label: 'Dots', type: 'range', min: 0, max: 1, step: 0.01, default: 0.6 },
      { key: 'seed', label: 'Variation', type: 'range', min: 1, max: 100, step: 1, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const rand = createSeededRandom(params.seed ?? 1) || createSeededRandom(1);
      const rx = canvas.width * Number(params.width ?? 66) / 200, ry = canvas.height * Number(params.height ?? 80) / 200;
      const points = Math.round(Number(params.points ?? 22)), spike = Number(params.spike ?? 0.34);
      const line = Number(params.line ?? 10), dots = Number(params.dots ?? 0.6);
      const shape = [];
      for (let i = 0; i < points; i++) {
        const a = (i / points) * Math.PI * 2 - Math.PI / 2, half = Math.PI / points;
        shape.push([a + (rand() - 0.5) * half * 0.7, 0.8 + rand() * 0.2]);
        shape.push([a + half + (rand() - 0.5) * half * 0.4, 0.8 - spike * (0.8 + rand() * 0.4)]);
      }
      const path = (scale, dx = 0, dy = 0) => {
        ctx.beginPath();
        shape.forEach(([a, r], i) => {
          const px = Math.cos(a) * r * rx * scale + dx, py = Math.sin(a) * r * ry * scale + dy;
          if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        });
        ctx.closePath();
      };
      ctx.save();
      ctx.translate(canvas.width * Number(params.posX ?? 50) / 100, canvas.height * Number(params.posY ?? 50) / 100);
      ctx.lineJoin = 'miter';
      ctx.fillStyle = ctx.strokeStyle = params.border ?? '#14100c';
      ctx.lineWidth = line * 2;
      path(1, line * 1.4, line * 1.6); ctx.fill();
      path(1); if (line) ctx.stroke();
      ctx.fillStyle = params.outer ?? '#ff7a1a'; ctx.fill();
      ctx.lineWidth = line;
      path(0.86); if (line) ctx.stroke();
      ctx.fillStyle = params.middle ?? '#ffd21a'; ctx.fill();
      path(0.7);
      ctx.fillStyle = params.color ?? '#fff8dc'; ctx.fill();
      if (dots > 0) {
        // Dots grow from the middle to the border
        path(0.86); ctx.clip();
        ctx.fillStyle = params.outer ?? '#ff7a1a';
        ctx.beginPath();
        const gap = Math.max(8, canvas.width / 110);
        for (let j = -Math.ceil(ry / gap); j * gap < ry; j++) {
          for (let i = -Math.ceil(rx / gap); i * gap < rx; i++) {
            const px = (i + (j & 1) / 2) * gap, py = j * gap;
            const r = gap * 0.42 * dots * clamp((Math.hypot(px / rx, py / ry) - 0.34) * 2.4, 0, 1);
            if (r < 0.5) continue;
            ctx.moveTo(px + r, py);
            ctx.arc(px, py, r, 0, Math.PI * 2);
          }
        }
        ctx.fill();
      }
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  codeRain: {
    name: 'Code Rain',
    params: [
      { key: 'color', label: 'Color', type: 'color', default: '#19e36b' },
      { key: 'size', label: 'Letter Size', type: 'range', min: 8, max: 60, step: 1, default: 18 },
      { key: 'density', label: 'Density', type: 'range', min: 0.05, max: 1, step: 0.05, default: 0.5 },
      { key: 'from', label: 'From %', type: 'range', min: 0, max: 100, step: 1, default: 0 },
      { key: 'to', label: 'To %', type: 'range', min: 0, max: 100, step: 1, default: 100 },
      { key: 'opacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.6 },
      { key: 'seed', label: 'Variation', type: 'range', min: 1, max: 100, step: 1, default: 1 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const rand = createSeededRandom(params.seed ?? 1) || createSeededRandom(1);
      const size = Math.max(4, Number(params.size ?? 18));
      const density = Number(params.density ?? 0.5);
      const top = canvas.height * Math.min(Number(params.from ?? 0), Number(params.to ?? 100)) / 100;
      const bottom = canvas.height * Math.max(Number(params.from ?? 0), Number(params.to ?? 100)) / 100;
      const glyphs = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモ0123456789:=*+';
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, top, canvas.width, bottom - top);
      ctx.clip();
      ctx.globalCompositeOperation = 'screen';
      ctx.font = `${size}px "MS Gothic", "Hiragino Kaku Gothic ProN", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = params.color ?? '#19e36b';
      const opacity = clamp(Number(params.opacity ?? 0.6), 0, 1);
      for (let x = size / 2; x < canvas.width; x += size) {
        if (rand() > density) continue;
        const length = 8 + Math.floor(rand() * 26), bright = 0.3 + rand() * 0.7;
        let y = top + (rand() * 1.2 - 0.3) * (bottom - top);
        for (let i = 0; i < length; i++, y += size) {
          ctx.globalAlpha = opacity * bright * Math.pow((i + 1) / length, 1.3);
          ctx.fillText(glyphs[Math.floor(rand() * glyphs.length)], x, y);
        }
      }
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  frame: {
    name: 'Frame',
    params: [
      { key: 'corners', label: 'Corners', type: 'select', options: ['Plain', 'Notched', 'Ornate'], default: 'Ornate' },
      { key: 'color', label: 'Color', type: 'color', default: '#d9b36a' },
      { key: 'margin', label: 'Margin', type: 'range', min: 0, max: 150, step: 1, default: 28 },
      { key: 'thickness', label: 'Thickness', type: 'range', min: 1, max: 30, step: 0.5, default: 3 },
      { key: 'double', label: 'Second Line Gap', type: 'range', min: 0, max: 40, step: 1, default: 9 },
      { key: 'cornerSize', label: 'Corner Size', type: 'range', min: 10, max: 300, step: 1, default: 80 },
      { key: 'opacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.9 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const W = canvas.width, H = canvas.height;
      const corners = params.corners ?? 'Ornate';
      const thick = Math.max(0.5, Number(params.thickness ?? 3));
      const second = Number(params.double ?? 9);
      const c = Number(params.cornerSize ?? 80);
      ctx.save();
      ctx.globalAlpha = clamp(Number(params.opacity ?? 0.9), 0, 1);
      ctx.strokeStyle = ctx.fillStyle = params.color ?? '#d9b36a';
      ctx.lineCap = 'round';
      const line = (m, width) => {
        const n = corners === 'Notched' ? c * 0.4 : 0;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(m + n, m);
        ctx.lineTo(W - m - n, m);
        if (n) ctx.arc(W - m, m, n, Math.PI, Math.PI / 2, true);
        ctx.lineTo(W - m, H - m - n);
        if (n) ctx.arc(W - m, H - m, n, -Math.PI / 2, Math.PI, true);
        ctx.lineTo(m + n, H - m);
        if (n) ctx.arc(m, H - m, n, 0, -Math.PI / 2, true);
        ctx.lineTo(m, m + n);
        if (n) ctx.arc(m, m, n, Math.PI / 2, 0, true);
        ctx.closePath();
        ctx.stroke();
      };
      const margin = Number(params.margin ?? 28) + thick / 2;
      line(margin, thick);
      if (second > 0) line(margin + second, Math.max(0.5, thick * 0.45));
      if (corners === 'Ornate') {
        const m = margin + second;
        for (const [ox, oy, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) {
          ctx.save();
          ctx.translate(ox, oy);
          ctx.scale(sx, sy);
          ctx.lineWidth = thick * 0.8;
          // The same scroll along both borders, mirrored on the diagonal
          for (let k = 0; k < 2; k++) {
            if (k) ctx.transform(0, 1, 1, 0, 0, 0);
            ctx.beginPath();
            ctx.moveTo(c * 0.12, c * 0.12);
            ctx.bezierCurveTo(c * 0.35, c * 0.02, c * 0.6, c * 0.4, c * 0.78, c * 0.2);
            ctx.bezierCurveTo(c * 0.86, c * 0.08, c * 0.66, c * 0.04, c * 0.66, c * 0.16);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(c * 0.78, c * 0.2);
            ctx.quadraticCurveTo(c * 0.95, c * 0.02, c * 1.3, c * 0.03);
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(c * 0.3, c * 0.3, thick * 1.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  tilt: {
    name: 'Tilt',
    params: [
      { key: 'angle', label: 'Angle', type: 'range', min: -45, max: 45, step: 0.5, default: -6 },
      { key: 'zoom', label: 'Extra Zoom', type: 'range', min: 0.5, max: 2, step: 0.01, default: 1 },
      { key: 'offsetX', label: 'Offset X', type: 'range', min: -500, max: 500, step: 1, default: 0 },
      { key: 'offsetY', label: 'Offset Y', type: 'range', min: -500, max: 500, step: 1, default: 0 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      const W = canvas.width, H = canvas.height;
      const rad = (Number(params.angle ?? -6) * Math.PI) / 180;
      const source = createCanvas(W, H);
      source.getContext('2d').drawImage(canvas, 0, 0);
      // Smallest zoom that leaves no empty corner
      const sin = Math.abs(Math.sin(rad)), cos = Math.abs(Math.cos(rad));
      const fit = Math.max(cos + sin * H / W, cos + sin * W / H) * Number(params.zoom ?? 1);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(W / 2 + Number(params.offsetX ?? 0), H / 2 + Number(params.offsetY ?? 0));
      ctx.rotate(rad);
      ctx.scale(fit, fit);
      ctx.drawImage(source, -W / 2, -H / 2);
      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  },

  scanLines: {
    name: 'Scanlines',
    params: [
      { key: 'opacity', label: 'Opacity', type: 'range', min: 0, max: 1, step: 0.01, default: 0.2 },
      { key: 'density', label: 'Density', type: 'range', min: 1, max: 10, step: 1, default: 8 }
    ],
    apply: (ctx, canvas, params, abortSignal) => {
      // Ensure clamp exists or use Math fallback
      const val = params.opacity ?? 0.2;
      const opacity = Math.min(Math.max(val, 0), 1);

      // Invert density logic: 
      // Higher density input (e.g. 10) -> Smaller spacing (e.g. 2) -> More lines
      const rawDensity = Math.max(1, Math.round(params.density ?? 8));
      const spacing = Math.max(2, 12 - rawDensity);

      const w = ctx.canvas.width;
      const h = ctx.canvas.height;

      if (opacity <= 0) return;

      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, ' + opacity + ')';

      // Draw lines across the screen space using the calculated spacing
      for (let row = 0; row < h; row += spacing) {
        ctx.fillRect(0, row, w, 1);
      }

      ctx.restore();
      return { canvas, ctx, abortSignal };
    }
  }
};

function getAvailableEffects() {
  // get then sorted list of effect IDs and names
  return Object.entries(EFFECTS_REGISTRY)
    .map(([id, def]) => ({ id, name: def.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
