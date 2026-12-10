# Camera, depth and lighting upgrade (Void Mart and Volt Labs, season 1)

Recorded 2026-12-08. Starts with the next Void Mart or Volt Labs episode made after the 12/10 restart.

## 1. Owner instructions (2026-12-08, review-session chat, verbatim)
- (a) "일단 시즌1은 기존대로 유지. 시즌2부터 바뀐 그림체로 가자고. 다시쓰는 상식은 바로 바꾸고. 왜 시즌2로 미루냐면, 더 좋은 방식이 있을지도 모르니까."
- (b) Following (a): "카메라·조명 개선은 지금 다음에 만들 분량에 바로 넣자."

## 2. Scope (the review session's reading and design; not confirmed by the owner)
- **Season 1:** character design and drawing style stay as they are. Only camera, lighting and depth improve, starting with the next episode made.
- **Season 2:** a new drawing style starts in season 2 (Void Mart season 2 = 1/2, episode 29 on). The review session will set the method around 12/22. No season-2 style work before then.
- **Which episodes:** the next episode made for Void Mart or Volt Labs, and every one after it. Already scheduled episodes (VM17 on 12/9, VL17 on 12/10) are not touched. STILL RECORDING (horror) is not included, because the owner did not mention it.
- **Unchanged:**
  - character face and body detail (it must not get simpler)
  - voices
  - caption style and colour
  - length and title rules
  - the end card
  - the script method

## 3. What to add
The current engine (vm17 film.js) has VMCAM and shotAt. It has no zoom, parallax, rim light, vignette, grain or depth of field. How the code is structured is up to this session.

### 3.1 Camera: one pinhole camera projects every layer
```js
let CAM = { cx:0, cy:0, D:1600, f:1600, ppx:540, ppy:960, roll:0, shx:0, shy:0 };
const S = z => CAM.f / (CAM.D + z);   // scale of layer z -> parallax comes for free
function setT(g, z){ const s=S(z); g.setTransform(1,0,0,1,0,0); g.translate(CAM.ppx+CAM.shx, CAM.ppy+CAM.shy); if(CAM.roll) g.rotate(CAM.roll); g.scale(s,s); g.translate(-CAM.cx,-CAM.cy); }
// camAt(t) returns { cam, focus, ap } for each shot.
// Dolly zoom: D 2800->480 with f = k*(D+z_subject), so the subject keeps its size and the background moves.
// Crash zoom: k = dt<.13 ? (dt/.13)**2 : 1+.09*Math.exp(-(dt-.13)*8)*Math.sin((dt-.13)*26)
// Handheld: shx = 5*sin(t*9.7+p)+3*sin(t*17.3), shy = 4*sin(t*11.3+p)+2*sin(t*19.1), roll = .004*sin(t*6.1)  (fixed-seed phase)
```
- **Camera rules (review session, 12/10; replace the earlier "one move per shot" summary):**
  - Move only for a reason: the speaker changes, an object enters, or a reaction is shown.
  - Reframe for every line of dialogue.
  - The lead fills the frame. No empty band of ceiling at the top or floor at the bottom.
  - Characters look at each other or at an object, never just stand facing the camera.
  - Hold the camera still while a laugh beat plays inside the frame.
  - Scene transitions pass through an object.
  - Available moves when there is a reason: dolly zoom, slow push-in, crash zoom, whip pan, focus pull, light handheld, low angle or tilt.
- **Motion (review session's 12/9 frame analysis):**
  - A big pose change goes: anticipation (a slight move the opposite way), then 1–2 smear frames, then the cut, then a spring on arrival.
  - A pose-drawing change always overlaps a camera move or a scale change. Swapping only the drawing looks choppy.
  - Drawings change every 2 frames (12 per second); the camera moves every frame.

### 3.2 Depth: at least 3 layers plus a blurred foreground
| Layer | z |
|---|---|
| far background | 350 or more |
| middle | 120 to 150 |
| characters | 0 |
| foreground props | −220 |
| very close foreground (now and then) | −900 |

Blur each layer by its distance from the focus plane:
```js
const coc = z => cfg.ap * 27 * Math.abs(S(z) - S(cfg.focus)) / Math.max(.6, S(cfg.focus));   // px, capped at 26
comp.filter = b > .4 ? `blur(${Math.min(b,26).toFixed(1)}px)` : 'none'; comp.drawImage(layer,0,0);
```

### 3.3 Lighting and finishing
Draw each character on its own canvas, then apply these to that canvas only.

```js
function rimLight(ch, dx, dy, col, alpha){ /* fill the silhouette with col, subtract the silhouette offset by (dx,dy), keep the edge, source-atop onto ch */ }
function keyFalloff(ch, topY, botY){ /* source-atop linear gradient: rgba(210,230,255,.10) -> 0 at .55 -> rgba(18,10,50,.45) */ }
```

- **Two rim lights:**
  - a cool light from above: dy 4–12 px, alpha .55
  - a warm light from the light-source side: dx offset, alpha .7 or less
- **Contact shadows:** under objects and feet, a radialGradient from rgba(10,5,30,.55) to 0.
- **Bloom:** only glowing things (fluorescent lights, signs, screens), drawn into their own buffer. Blur it at 14 px and at 40 px and composite with 'lighter'.
- **Vignette:** a radialGradient from 0 at the centre to rgba(8,4,24,.62) at the edges.
- **Grain:** fixed seed, kept light.
- **Rendering:** render each shot separately, then join them. The sample took 71 s for 12.5 s (375 frames) on 4 cores. A fixed shot can be re-rendered alone.

## 4. Problems seen in the review session's sample (do not repeat)
1. **Bloom too strong:** the vanishing point and the side of a face washed out to white. Start at about half the sample's alpha (.55/.35), then raise it while watching frames (guess).
2. **Focus pull blurring a speaker:** a face was blurred for 0.3 s after its line started. Finish the pull before the line, or keep a speaking face blurred for no more than 0.2 s.
3. **Whip pan smearing the whole frame:** keep it to 0.3 s or less, never during a line, and leave no ghosting on faces.
4. **Rim light too wide:** a wide warm rim makes the character look like a sticker. Keep it about 6 px wide at 1080 and not too bright.
5. **Crash zoom too far:** zooming past the source resolution blurs the drawing. Cap the zoom.
6. **Empty strip at the bottom:** the bottom 20–28% of the frame became an empty navy band under the shelf that hid the characters. Never leave the bottom empty.
7. **Captions over faces:** captions must not sit on faces or on heavy lines such as shelf edges.
8. **Cropped signs:** signs and lettering must not be cut off at the frame edge.

## 5. Checks and reporting
- **Look at these yourself:**
  - a strip at 0.2 s steps around every shot boundary
  - the first frame
  - face sharpness during lines
  - caption position
- **First episode with the upgrade:** include one side-by-side sheet comparing a scene from the previous episode with the same kind of scene in the new one.
- **Report:**
  - what went in and what did not
  - the extra production time per episode
  - the extra usage
- **If the engine work is not checked in time:** the first episode's schedule is tight. Do not publish unchecked visuals. Ship that episode with only the parts that passed checks (for example camera and depth) to keep the air time, carry the rest to the next episode, and report what slipped. (This is the review session's decision.)

## 6. Notes
- The repository is public. Do not commit unreleased episode content, the sample, or season-2 art material.
- The production trigger is turned back on at the 12/10 check.
