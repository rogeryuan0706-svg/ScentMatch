# 香水数据与资源说明

## 核对口径

2026-12-24 查阅各品牌中国或美国官网公开商品页，读取产品名、版本、明示气味、规格与标价。下表逐行给出原始链接。未保存第三方整页、实拍图、宣传段落或用户评论。网站信息会变动或受地区限制，查阅日期只表示本次核对时间。

- 61 个版本、9 个品牌、113 条规格。分别为 Diptyque 25、Demeter 20、CHANEL 6、Maison Margiela 4、Jo Malone London 2，其余 4 个品牌各 1 个版本。同一产品 EDT 和 EDP 分行。中文名和别名用于检索，包含本站翻译。
- 香奈儿 6 个版本为中国官网标价。其余为美国官网美元价。采用[欧洲央行参考汇率](https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml) 2026-12-23 快照，1 欧元折合 1.0678 美元、7.1575 人民币。折算公式为美元价 × 7.1575 ÷ 1.0678，四舍五入到元。[历史序列](https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist.xml)可按日期查询。未计税、运费或渠道差价，未验证库存和国内可购性，不能作为采购承诺。严格预算也只对应这一批参考价。
- 原单位见 price_variants.unit。美制 1、1.7、3.4 fl oz 分别按约 30、50、100 ml 归档，详情页保留原单位。15 ml 以内作为小规格，按实价单独记录。规格收录并不穷尽所有渠道。雅顿绿茶保留官网名称 Scent Spray，不推测其浓度。
- notes 是对品牌明确给出的气味线索的中文归纳，可能是意象或香调，不是配方或原料含量。top_notes、middle_notes、base_notes 仅录入有明确分层或先后描述的部分。10 个版本有至少一段，9 个版本有完整三段。五号 EDP 的年份对应 1986 年版本，壁炉火光为 2015 年，其他 59 个版本留空。仅迪奥旷野 EDT 的官方问答提供了本次采用的 6–8 小时范围，未作独立实测。
- fragrance_family、main_accords、notes 的重要性排序、1–5 级感觉维度、浓淡、扩散、季节、场景、气候、独特性和 data_confidence 均为本站主观判断或规则推定。依据气味描述和感觉强度推测适用条件。例如偏清新、较轻的香气优先用于通勤、夏季，贴肤优先用于办公室。未采用品牌受欢迎度、销量、性别或人群评分。评分与置信度在本机计算。
- Fragrantica 未取得再发布授权，访问搜索页时收到访问限制，未继续抓取。所有评分、票数、直达 URL 均为空。src/external.ts 构造必应限定站点搜索，访客点击才会打开，需核对具体版本。外部服务可能受网络和地区影响。

## 使用边界

代码及原创技术文档的 MIT 许可不涵盖品牌名称、商标、数据集、PRD 或图片。产品信息仅摘录事实与来源，无品牌背书。来源网站的素材权利归原权利人。对外发布或另行分发数据之前需复核相应渠道的条款与许可。

public/hero.webp、note0–17.webp 是本项目生成的艺术示意图，mark.svg 为项目绘制，docs 下的截图来自本项目。它们随项目供展示，未取用第三方香水瓶图片。用户提交的原始需求保留在 docs/PRD.md。图标使用 [Lucide](https://lucide.dev/license)，遵守其 ISC 和 MIT 条款。React 及 Vite 采用 MIT，TypeScript 采用 Apache-2.0，其他依赖见各自 npm 包许可。使用系统字体，无在线字体请求。

## 品牌商品页索引

|品牌|检索名|商品页|规格与原价|
|---|---|---|---|
|Diptyque|希腊无花果|[Philosykos EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-philosykos-50ml-philo50v2)|50 ml $145|
|Jo Malone London|鼠尾草与海盐|[Wood Sage & Sea Salt Cologne](https://www.jomalone.com/product/25946/32241/colognes/wood-sage-sea-salt-cologne)|9 ml $30 · 30 ml $95 · 50 ml $125 · 100 ml $175|
|Maison Margiela|壁炉火光|[REPLICA By the Fireplace EDT](https://www.maisonmargiela-fragrances.us/fragrances/replica-eau-de-toilette/replica-by-the-fireplace/MM005.html)|10 ml $32 · 30 ml $89 · 100 ml $170|
|Jo Malone London|英国梨与小苍兰|[English Pear & Freesia Cologne](https://www.jomalone.com/product/25946/12553/colognes/english-pear-freesia-cologne)|9 ml $30 · 30 ml $95 · 50 ml $125 · 100 ml $175|
|Diptyque|檀道|[Tam Dao EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-tam-dao-tamdao50v2)|50 ml $145|
|Elizabeth Arden|绿茶|[Green Tea Scent Spray](https://www.elizabetharden.com/products/green-tea-scent-spray)|1.7 fl oz $40 · 3.4 fl oz $52|
|Maison Margiela|慵懒周末|[REPLICA Lazy Sunday Morning EDT](https://www.maisonmargiela-fragrances.us/fragrances/replica-eau-de-toilette/replica-lazy-sunday-morning/MM009.html)|10 ml $32 · 30 ml $89 · 100 ml $170|
|CHANEL|蔚蓝男士|[Bleu de Chanel Parfum](https://www.chanel.cn/cn/fragrance/p/107180/bleu-de-chanel-eau-de-parfum-spray/)|50 ml ¥1110 · 100 ml ¥1550|
|Le Labo|檀香 33|[Santal 33 EDP](https://www.lelabofragrances.com/santal-33-147.html)|15 ml $113 · 50 ml $250 · 100 ml $348 · 500 ml $1138|
|Creed|拿破仑之水|[Aventus EDP](https://creedboutique.com/products/aventus)|30 ml $270 · 50 ml $380 · 100 ml $510|
|Dior|旷野|[Sauvage EDT](https://www.dior.com/en_us/beauty/products/sauvage-eau-de-toilette-Y0685240.html)|30 ml $75 · 60 ml $115 · 100 ml $142 · 200 ml $199|
|Maison Margiela|爵士酒廊|[REPLICA Jazz Club EDT](https://www.maisonmargiela-fragrances.us/fragrances/replica-eau-de-toilette/replica-jazz-club/MM008.html)|10 ml $32 · 30 ml $89 · 100 ml $170|
|Maison Margiela|绿林漫游|[REPLICA Greenwood Getaway EDT](https://www.maisonmargiela-fragrances.us/fragrances/replica-eau-de-toilette/replica-greenwood-getaway/MM214.html)|100 ml $170|
|CHANEL|五号（经典）|[N°5 EDP](https://www.chanel.cn/cn/fragrance/p/125530/n5-eau-de-parfum-spray/)|35 ml ¥950 · 50 ml ¥1270 · 100 ml ¥1800|
|CHANEL|可可小姐|[Coco Mademoiselle EDP](https://www.chanel.cn/cn/fragrance/p/116520/coco-mademoiselle-eau-de-parfum-spray/)|35 ml ¥930 · 50 ml ¥1240 · 100 ml ¥1760|
|CHANEL|邂逅清新|[Chance Eau Fraîche EDT](https://www.chanel.cn/cn/fragrance/p/136420/chance-eau-fraiche-eau-de-toilette-spray/)|35 ml ¥750 · 50 ml ¥1010 · 100 ml ¥1460|
|CHANEL|邂逅柔情|[Chance Eau Tendre EDT](https://www.chanel.cn/cn/fragrance/p/126310/chance-eau-tendre-eau-de-toilette-spray/)|35 ml ¥750 · 50 ml ¥1010 · 100 ml ¥1460|
|CHANEL|邂逅柔情|[Chance Eau Tendre EDP](https://www.chanel.cn/cn/fragrance/p/126260/chance-eau-tendre-eau-de-parfum-spray/)|35 ml ¥930 · 50 ml ¥1240 · 100 ml ¥1760|
|Diptyque|感官之水|[Eau des Sens EDT](https://us.diptyqueparis.com/en-us/products/eau-des-sens-eau-de-toilette-sens50v2)|50 ml $145|
|Diptyque|杜桑|[Do Son EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-do-son-doson50v2)|50 ml $145|
|Diptyque|圣日耳曼大道34号|[34 boulevard Saint Germain EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-34-boulevard-saint-germain-34bedt100v1)|100 ml $230|
|Diptyque|奥莱纳|[Olène EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-olene-olene100v3)|100 ml $195|
|Diptyque|杜耶尔|[Eau Duelle EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-eau-duelle-duelle100v2)|100 ml $195|
|Diptyque|玫瑰之水|[Eau Rose EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-eau-rose-50ml-1)|50 ml $145|
|Diptyque|三重水|[L'Eau Trois EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-eau-trois-trois100v2)|100 ml $195|
|Diptyque|维提里欧|[Vetyverio EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-vetyverio-vety50v2)|50 ml $145|
|Diptyque|橙花之水|[L'Eau de Néroli EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-eau-de-neroli-nero100v2)|100 ml $195|
|Diptyque|天竺葵之水|[Geranium Odorata EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-geranium-odorata-gera100v2)|100 ml $195|
|Diptyque|东京柑橘|[Oyédo EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-oyedo-oyedo100v3)|100 ml $195|
|Diptyque|水中影|[L'Ombre dans l'Eau EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-ombre-dans-eau-ombre50v2)|50 ml $145|
|Diptyque|纸染|[L'Eau Papier EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-eau-papier-papier50)|50 ml $145|
|Diptyque|奥尔菲恩|[Orphéon EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-orpheon-orphedt100)|100 ml $195|
|Diptyque|伊利欧|[Ilio EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-ilio-ilio100v4)|100 ml $195|
|Diptyque|肌肤之花|[Fleur de Peau EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-fleur-de-peau-fleur100)|100 ml $195|
|Diptyque|慢调|[Eau Lente EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-eau-lente-lente100v2)|100 ml $195|
|Diptyque|金苹果之水|[L'Eau des Hespérides EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-eau-des-hesperides-hesp100v2)|100 ml $195|
|Diptyque|小苍兰之水|[Ofrésia EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-ofresia-ofresia100v2)|100 ml $195|
|Diptyque|常春藤之水|[Eau de Lierre EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-eau-de-lierre-lierre100v3)|100 ml $195|
|Diptyque|莫赫利之水|[Eau Mohéli EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-eau-moheli-mohe100v2)|100 ml $195|
|Diptyque|水之香|[L'Eau EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-eau-eau100v2)|100 ml $195|
|Diptyque|另一种香气|[L'Autre EDT](https://us.diptyqueparis.com/en-us/products/eau-de-toilette-autre-autre100v2)|100 ml $195|
|Demeter|雨|[Rain Cologne](https://demeterfragrance.com/products/rain-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|雨后泥土|[Petrichor Cologne](https://demeterfragrance.com/products/petrichor-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|雷雨|[Thunderstorm Cologne](https://demeterfragrance.com/products/thunderstorm-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|婴儿爽身粉|[Baby Powder Cologne](https://demeterfragrance.com/products/baby-powder-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|忍冬|[Honeysuckle Cologne](https://demeterfragrance.com/products/honeysuckle-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|香草蛋糕糊|[Vanilla Cake Batter Cologne](https://demeterfragrance.com/products/vanilla-cake-batter-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|柠檬蛋白派|[Lemon Meringue Cologne](https://demeterfragrance.com/products/lemon-meringue-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|伯爵茶|[Earl Grey Tea Cologne](https://demeterfragrance.com/products/earl-grey-tea-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|茉莉|[Jasmine Cologne](https://demeterfragrance.com/products/jasmine-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|菠萝|[Pineapple Cologne](https://demeterfragrance.com/products/pineapple-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|雪松|[Cedar Cologne](https://demeterfragrance.com/products/cedar-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|檀香|[Sandalwood Cologne](https://demeterfragrance.com/products/sandalwood-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|青草|[Grass Cologne](https://demeterfragrance.com/products/grass-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|洁净肌肤|[Clean Skin Cologne](https://demeterfragrance.com/products/clean-skin-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|薰衣草|[Lavender Cologne](https://demeterfragrance.com/products/lavender-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|海盐微风|[Salt Air Cologne](https://demeterfragrance.com/products/salt-air-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|黑胡椒|[Black Pepper Cologne](https://demeterfragrance.com/products/black-pepper-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|皮革|[Leather Cologne](https://demeterfragrance.com/products/leather-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|黑巧克力|[Dark Chocolate Cologne](https://demeterfragrance.com/products/dark-chocolate-cologne-spray)|1 oz $27 · 3.4 oz $49|
|Demeter|蜂蜜|[Honey Cologne](https://demeterfragrance.com/products/honey-cologne-spray)|1 oz $27 · 3.4 oz $49|
