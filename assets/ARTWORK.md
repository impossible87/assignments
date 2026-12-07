# 山海长卷

用途：首页插画与跨专题页面切换。通过本次会话内置 image_gen 生成，原图保留为 shanhai-scroll.png；站点使用 assets/shanhai-scroll.webp（2172 × 724，约 227 KB）。WebP 仅作标准压缩，未改变构图。八个章节的线描意象为源码 SVG。

生成提示词：

> Create one original ultra-wide horizontal landscape painting for a refined Chinese 'Shanhai learning atlas' website page-transition. This is an artwork asset, not a website mockup. Panoramic Chinese handscroll composition, ideally 3:1 landscape. Warm pale rice-paper background (#f5f2e9), very fine dark pine-green ink contours, restrained mineral jade and stone blue washes, a few muted ochre rock accents, one small desaturated cinnabar sun. Low contrast, airy, scholarly, contemporary editorial elegance. Across one continuous flowing landscape: forked mountain paths at left, a winding trail among peaks, overlapping calm river currents in the middle, a modest timber pavilion and arched footbridge, bamboo and ancient tree rings at right; drifting negative-space mist connects the scenes. These elements subtly express choices, practice, reuse, making, relationships, action, skills and memory. Landscape occupies the middle band with generous empty paper above and below, clear calm outer edges so it can pass as a moving paper veil. Thin hand-drawn texture, translucent mineral-pigment watercolor on paper, irregular organic mountain forms rather than triangular polygons. No lettering, no calligraphy, no labels, no border, no user interface, no watermark, no people, no saturated teal/orange, no shiny 3D, no photorealism, no dense fantasy spectacle. The result should feel like a quiet, beautiful unfolding scroll, suited to a 400ms page transition.

动效（第二版“展卷入境”）：三层 SVG 纸色曲面依次铺开，连续山海画幅在六个裁切带中以父子反向 transform 展开。目标专题的卷号、名称、意象和强调色进入画面，再揭开正文。离页约610ms、入页约660ms；返回目录或前一卷时反向收卷。SVG 曲面会重绘，尚未实测实体移动设备 FPS。

使用现有 GSAP core 的时间线与数值插值，不新增框架、插件或 WebGL。读取系统减少动态偏好时直接导航；锚点、外链、下载、新标签页保持浏览器原有行为。Esc 可取消尚未提交的离页动画，返回后清理覆盖层。图片未加载时直接导航，动画脚本未加载时定时释放到页覆盖层。

参考研究（2026-12-06，借机制后独立实现，未复制第三方图片与源码）：

- [Codrops · Rapid Image Layers Animation](https://tympanus.net/codrops/2020/04/07/rapid-image-layers-animation/)：实际点击 demo，借鉴裁切容器与图像反向位移。
- [Codrops · SVG Mask Transitions](https://tympanus.net/codrops/2026/03/11/svg-mask-transitions-on-scroll-with-gsap-and-scrolltrigger/)：实际滚动 demo，借鉴分段顺序与边缘重叠。
- [Codrops · From Shader Uniforms to Clip-Path Wipes](https://tympanus.net/codrops/2026/05/06/from-shader-uniforms-to-clip-path-wipes-how-gsap-drives-my-portfolio/)：阅读实现文章，借鉴预取与离页动画并行、分阶段编排。

本网站保持普通多页导航；没有引入案例中的 Barba、Three.js、OGL、Lenis 或滚动自动跳页。


## 2026-12-07 · 观星山海与透明近景

最终采用的新资产：

- `shanhai-landscape-v3.png`：1672 × 941，原创远景；站点 WebP 293804 字节。
- `shanhai-foreground-v3.png`：1672 × 941，RGBA 透明松石近景；alpha 覆盖0–255，站点 WebP 243078 字节。

两图均通过本次会话内置 image_gen 生成，原始PNG保留于工作区 `work/atlas-implementation/art/`，WebP以quality=88、method=6标准编码，保留透明通道。旧长卷保留为历史版本。本次没有使用外部图库图片。

远景提示词：

> Create an original breathtaking panoramic Chinese mythic landscape painting used as a full-screen transition scene in a sophisticated Shanhai learning atlas website. The attached landscape is a STYLE AND PALETTE REFERENCE only, not an edit target to preserve. Evolve its delicate hand-drawn mineral-pigment painting into a cinematic 'passing through the mountains to an observatory of knowledge'. Wide landscape composition ideally 16:9. A magnificent but believable ancient Chinese bronze celestial armillary ring stands on a tiny stone terrace near the right third, within vast layered mountain ranges, a narrow arched stone bridge and winding luminous pale river lead the eye from lower left deep into mist. Distant peaks in desaturated stone blue, midrange mineral jade and pine green, tiny restrained ochre/gold details, one small cinnabar sun behind thin clouds. Deep blue-green shadowed lower valleys contrast with luminous warm ivory mist. Impressive scale, exquisite landscape detail, scholarly Song dynasty landscape painting meets contemporary editorial art direction. NO people, NO gods or fantasy creatures, NO writing, NO calligraphy, NO symbols that look like text, NO UI, NO logos, NO borders, NO watermark. Avoid photorealism, video game concept art, glossy 3D, saturated neon, sci-fi rings with electric light, generic triangular mountains. Keep a broad calm ivory mist area in upper central sky, while the landscape occupies the lower 70 percent; outer edges contain airy atmosphere, no abrupt dark vignette. Depth is extremely important: distant mountain layers should recede through translucent cloud veils; foreground is intentionally sparse so a separate transparent foreground layer can be added later. This must be a richly authored painting, not a website mockup, not a flat decorative pattern. Use the reference's fine ink contours and textured translucent mineral color, with more dramatic scale and spatial depth.

透明近景提示词：

> Create a TRANSPARENT-BACKGROUND foreground overlay for the attached Chinese mineral-pigment landscape. The attached image is a style and composition reference; DO NOT reproduce its sky, river, distant mountains, observatory, sun, bridge, or paper background. This new image must have real alpha transparency. Wide landscape 16:9, matching the reference's fine ink outlines, muted pine/jade and stone-blue mineral watercolor washes and tiny ochre accents. Paint only a few exquisite NEAR foreground elements: a partly cropped pine tree and craggy scholar's rock entering from the far left edge, a partly cropped mountain ledge with a few bamboo leaves entering from the far right lower edge, and a very low thin foreground rocky shore along the bottom 10 percent. Keep the central 65 percent and upper 70 percent COMPLETELY TRANSPARENT, with spacious negative space so the valley and bronze observatory in the background remain unobstructed. The edges of rocks and needles are organic and detailed; a little translucent mist softens their inward edge but never form an opaque white haze over the center. This is a professionally painted separate scene layer for subtle cinematic parallax; not a complete illustration, not a rectangular framed border, not a mockup. No text, no people, no UI, no watermark. No white background, no checkerboard painted into the image, no dark vignette, no isolated geometric icons, no photorealistic or 3D rendering.

最终动效替换了第二版的六段图像条带：现在由同一幅连续远景、透明近景和云雾形SVG遮罩组成，消除条带接缝。前后图层以不同速度运动，主页封面也有轻微指针视差。深色保留自然画色，使用克制的亮度/饱和度调整，不使用反相滤镜。离页约690ms、入页约660ms；减少动态与异常回退继续生效。
