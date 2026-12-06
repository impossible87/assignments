# 山海长卷

用途：首页插画与跨专题页面切换。通过本次会话内置 image_gen 生成，原图保留为 shanhai-scroll.png；站点使用 assets/shanhai-scroll.webp（2172 × 724，约 227 KB）。WebP 仅作标准压缩，未改变构图。八个章节的线描意象为源码 SVG。

生成提示词：

> Create one original ultra-wide horizontal landscape painting for a refined Chinese 'Shanhai learning atlas' website page-transition. This is an artwork asset, not a website mockup. Panoramic Chinese handscroll composition, ideally 3:1 landscape. Warm pale rice-paper background (#f5f2e9), very fine dark pine-green ink contours, restrained mineral jade and stone blue washes, a few muted ochre rock accents, one small desaturated cinnabar sun. Low contrast, airy, scholarly, contemporary editorial elegance. Across one continuous flowing landscape: forked mountain paths at left, a winding trail among peaks, overlapping calm river currents in the middle, a modest timber pavilion and arched footbridge, bamboo and ancient tree rings at right; drifting negative-space mist connects the scenes. These elements subtly express choices, practice, reuse, making, relationships, action, skills and memory. Landscape occupies the middle band with generous empty paper above and below, clear calm outer edges so it can pass as a moving paper veil. Thin hand-drawn texture, translucent mineral-pigment watercolor on paper, irregular organic mountain forms rather than triangular polygons. No lettering, no calligraphy, no labels, no border, no user interface, no watermark, no people, no saturated teal/orange, no shiny 3D, no photorealism, no dense fantasy spectacle. The result should feel like a quiet, beautiful unfolding scroll, suited to a 400ms page transition.

动效：GSAP 仅移动覆盖层的 transform。离页约 200ms、到页约 280ms；读取系统减少动态偏好时直接导航。锚点、外链、下载、新标签页保持浏览器原有行为，Esc 可取消离页动画，浏览器返回清除覆盖层。图片未加载时直接导航。
