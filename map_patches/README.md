# M3 历史疆域补丁

在有 Python、NumPy、OpenCV 和 Shapely 2.x 的环境运行 `python chronatlas/prepare_maps.py atlas-tools`。脚本先核验上游 GeoJSON 的 Git blob 校验值，再应用补丁并同时生成宏观与近景地图。重建后运行 `python -X utf8 atlas-tools/build_polity_data.py` 刷新词典，运行 `python -X utf8 atlas-tools/audit_maps.py` 和 `python -X utf8 atlas-tools/m3_maps.py` 核对产物。

每份 `{year}.patch.json` 包含双语说明、史料链接和有序操作。新增年份通过 `base` 指向背景年份。几何借用通过 `from` 指向已修订的年份和要素。支持 `rename`、`remove`、`add_feature`、`replace_geometry` 与 `partition`。操作可对 `clip` 范围取交集，`partition` 将交集从原要素划出，`carve` 从周边冲突面扣除新增区域。样式 `approximate` 用于近似重建，`administration` 用于地方实际治理。

16 幅关键年份图是局部历史重建。来源清单区分年表或历史描述与实际使用的几何。早商、西周、唐初等时期的手绘概略范围只定位历史核心。1975 年主要订正越南，1991 年主要订正苏联解体及数处明显跨年边界。点击网页右上角年份可查看每幅图的资料年代和局限。地图关键年之间保留图源精度，视觉上只改变透明度，不插值控制边界。
