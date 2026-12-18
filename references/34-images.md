# 34. Source, direct and verify the image

Use when the object, location or finished work matters to the decision. A photo is not a requirement for every interface. Do not put a decorative stock photo above a work queue. Respect a no-image, no-network, or supplied-assets brief.

## Choose the right source before writing the hero

1. Check the supplied assets and project media. Can the user legally use them? Does the image show the right model, color, place and scale? Preserve product marks and factual details. Keep the original file.
2. For a **real business or listing**, use verified media for factual claims. Do not invent a room view, product feature, staff member or before-and-after result. Ask for missing media only when essential. Use an honest layout without the photo otherwise.
3. For a **fictional demo** or approved concept, if an image would help and a permitted generator is available, actually use it. Do not stop after writing a prompt. Check tool availability, cost policy, output rights and privacy. Use a new text brief rather than sending private images, client files or screenshots to a service. Never send an asset to a public host without permission. Respect the tool's content rules.
4. If a generator is unavailable, use a suitable licensed asset with local permission and required credit, or design around type and real detail. A technical drawing can explain construction. An original layered illustration can suit a playful brief. A generic outline, gradient, emoji or geometric stand-in cannot prove the quality of a room or product. Do not ship an empty media frame or broken external link.

## Direct a shot, not a whole website

Make the asset separately. Keep all interactive text, prices and controls in HTML. Write short concrete details:

```text
Subject and action: hot amber glass shaped by steel tongs.
Camera: close, side view. Show the contact point and mouth of the vessel.
Light and surface: hot edge, dark tools, tiny trapped bubbles, out-of-focus furnace.
Crop: 4:5 portrait. Keep the key action inside the middle horizontal band for mobile.
Leave out: words, logos, UI, watermarks, extra hands, unrelated props.
```

For a chair, use a three-quarter view that shows the leg joint, floor contact and scale. For a stay, show a room with a real view and useful light. For a gallery, use the actual work with neutral color. If the brief asks for a series, keep the same material, light and lens. Change the shot's purpose: wide context, object, then detail. Do not repeat the same shot three times.

## Prepare the result

- Inspect at full size. Check geometry, reflections, duplicated objects, texture, text and unintended logos. Reject a weak result. Change the specific cause in the prompt or choose a different asset. Do not keep retrying blindly.
- If a tool returns a temporary URL, fetch only the expected asset from a trusted source. Check the actual format and dimensions. Never execute a downloaded file. Do not embed an untrusted SVG as markup. Store a local optimized derivative. A page meant to work offline must load without that URL.
- Choose sizes for the rendered slot and device density. Inspect compression on fine edges. Reserve space with width and height or a matching aspect ratio. Use `srcset` for resolution, `picture` for different framing. Do not lazy-load the main visible image. Lazy-load distant images when useful. Avoid competing high-priority requests.
- For one image, keep meaning in `alt`. For decoration, use empty alt text. Do not duplicate a long caption. Keep important text off busy regions. Test with the image blocked and with a slow load.

Compare the actual [portrait](../examples/atelier/glass.webp) with the [mobile detail](../examples/atelier/detail.webp). Both show the tool and the open glass. Check the rendered crop, not just the original. In this example the smaller file comes from the center of the larger image. If that loses the important object, use a new composition or a different layout.

```html
<picture>
  <source media="(max-width: 52rem)" srcset="detail.webp" width="900" height="597">
  <img src="glass.webp" width="1122" height="1402"
       alt="Steel tongs shaping the lip of a glowing glass vessel">
</picture>
```

**Check in a browser:** Compare `currentSrc`, `naturalWidth`, the rendered box and what you see. A successful HTTP request does not prove that the focal point survived. Do not recolor a product to fit dark mode. Inspect light and dark edges. State where new images came from and what is simulated. The [performance guide](09-performance.md) covers measurement.

## A real miss with zero page overflow

These are crops from Chromium at the same 1024 px width and 200% root font size. Look for the place where the tongs touch the lip. Both pages fit the viewport. Only the second shows the action.

![Before: the tall slot loses the tool and the open edge](../examples/atelier/crop-before.webp)

![After: a shorter image above the text shows the contact point](../examples/atelier/crop-after.webp)

The tall text column stretched the other column. `object-fit: cover` then hid both sides. The [final CSS](../examples/atelier/atelier.css) checks the available width in a named container. It moves the image above the text when large type needs more room. At this width the browser still uses the portrait source. Changing the source alone would not fix the tall slot.
