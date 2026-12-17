# 09 · Speed, media, and production resilience

## Measure the right problem

"Slow" can mean the page loads late, input responds late, scrolling stutters, or the page jumps. Measure first, under the same device profile, data, cache, and network conditions. DevTools Network shows transfer and initiators; Performance shows the main thread, painting, and layout; Lighthouse gives a controlled lab result; real user measurement shows field behavior. A single screenshot measures none of these.

| Symptom | First tool and signal | Try first | Then verify |
|---|---|---|---|
| Main content late | Network waterfall and the Performance LCP element | Separate server time, late discovery, download, and paint | Did the element or its time change under the same conditions? |
| Heavy click | Performance interaction track, long task | Separate handler work, network waiting, and the next paint | Repeat the click and measure the next paint |
| Layout shifting | Layout shift track, before/after frames | Reserve space for media ratios, font swaps, and appearing banners | Test cold load and late-arriving data |
| Stuttery scrolling | Frames, Paint flashing, layers | Turn off large blur, fixed background, heavy listeners, and forced layout one at a time | Same scroll path on a low-power device |
| Slower on repeated open | Memory profile, DOM count, listeners | Clean up removed component's connections and timers | Repeat the same open/close cycle |

Common targets for Core Web Vitals:

- **LCP (Largest Contentful Paint):** when the largest visible content appears. Aim for 2.5 seconds or less.
- **INP (Interaction to Next Paint):** how quickly the page shows a response to input. Aim for 200 ms or less.
- **CLS (Cumulative Layout Shift):** how much the layout unexpectedly moves. Aim for a score of 0.1 or less.

For real visits, check the 75th percentile for phones and desktops separately. One Lighthouse score or local run is not a result from real users. Total Blocking Time (TBT) is not INP. Report the tool, version, number of runs, cache, and test limits. Compare the middle value of several runs. A small difference may just be noise.

## Derive the image budget from the real size

1. Measure the real CSS width and the target pixel density. A 360 CSS px area can be tried with about 720 source pixels at 2 DPR. Review sharpness and transfer together. Do not send the big original to every device.
2. Use `srcset` at different resolutions of the same framing and `sizes` that matches the real layout. Use `picture` with different crops for art direction. Produce AVIF, WebP, and a proper fallback if your pipeline supports them. Do not put example paths into the app if the files do not actually exist.
3. Reserve space before loading with `width` and `height` or a correct `aspect-ratio`. If the crop ratio differs, change it at the breakpoint too. Do not stretch the product. Use `loading="lazy"` for below-the-fold images; usually not for the main LCP image. For the one true priority candidate, evaluate `fetchpriority="high"` by measuring.

```html
<img src="/images/counter-960.webp"
     srcset="/images/counter-480.webp 480w, /images/counter-960.webp 960w,
             /images/counter-1440.webp 1440w"
     sizes="(min-width: 64rem) 32rem, calc(100vw - 2rem)"
     width="1440" height="960" alt="Three lathes side by side on a workbench">
```

In this example, the image is 32rem wide on large screens. Below 64rem, it fills the screen except for a 1rem margin on each side. Compare `currentSrc`, natural size, download size, and actual display size. Too many early downloads compete with critical CSS. For decorative video, use a poster and consider data use and reduced motion. Do not leave a blank page on a slow connection.

## Typography and resources

Check the font license. Does the font include the characters and weights the page uses? Prefer WOFF2 when supported. Load only the weights you need. Choose a system backup font with similar letter widths. `font-display:swap` can show text early, but lines may break in new places when the font arrives. Measure before using `size-adjust`.

Preload only a font needed on the first screen. Check the URL, file type, and cross-origin settings. In Network, make sure the browser does not download the file twice. Block the font and check headings and controls again in the product's language.

## Main thread and painting

- Do not interleave layout reads (`getBoundingClientRect`, `offsetWidth`) and style writes in a loop. Batch the reads and apply the change in a single pass. Tie continuous visual updates to the frame with `requestAnimationFrame`; derive time progress from the timestamp, not the frame count.
- Use `IntersectionObserver` for visibility-only work, a CSS query on the container size first, and `ResizeObserver` if needed. Prevent the observer from continuously changing its own size. Call `disconnect()` on removal.
- Balance lazy-loading the heavy module on demand with having the critical work ready immediately. Do not load the whole library for a small interaction. Measure with a production build; do not mistake the dev server for end-user performance.
- For a large list, first paginate and reduce the data amount. If you need virtualization, plan keyboard, search, focus retention, screen reader position, and printing separately. Removing everything invisible from the DOM is not free.
- Many bright layers and full-screen `backdrop-filter` can be expensive. Compare against a simple opaque fallback. If the frame rate is low, find the widest painted surface first. Speeding up the animation does not remove unnecessary painting.

## Pre-launch conditions

Check supported features on the real target browsers. Give experimental features an `@supports` guard and a functional baseline. Consider differences from content security policy, asset base path, case sensitivity, font permissions, third-party blocking, stale cache, and production class stripping. Isolate the cause instead of hiding the error in the console. Check the project's privacy rules before adding analytics, external fonts, trackers, or a CDN. Do not include user data in tool logs or performance samples.

Sources: [Web Vitals](https://web.dev/articles/vitals), [LCP optimization](https://web.dev/articles/optimize-lcp), [MDN responsive images](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images). Opening external links requires network access; they are not required for the pack to work.
