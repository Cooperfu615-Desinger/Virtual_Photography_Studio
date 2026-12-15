// Control vocabularies like SHARED_COLOR_OPTIONS. Wearable IDs belong to the catalog.
function choices(rows) {
  return Object.freeze(rows.map(([id, zh, en, swatch]) => Object.freeze({ id, zh, en, swatch })));
}

export const jewelryOptions = Object.freeze({
  metal: choices([
    ['silver','銀色','silver','#C0C0C0'],
    ['gold','黃金色','yellow gold','#D4AF37'],
    ['rose-gold','玫瑰金','rose gold','#B76E79'],
    ['white-gold','白金色','white gold','#E5E4E2'],
    ['champagne','香檳金','champagne gold','#E6CFA1'],
    ['gunmetal','槍灰色','gunmetal','#53565A'],
    ['black','黑金屬','blackened metal','#292929'],
    ['bronze','古銅色','bronze','#997044'],
    ['copper','紅銅色','copper','#B87333'],
    ['titanium','鈦灰色','titanium gray','#878681'],
    ['pale-gold','淡金色','pale gold','#EFD99D'],
    ['rainbow','彩虹金屬','iridescent rainbow metal','linear-gradient(120deg,#d68ccb,#6c92ca,#6ac9ac,#ebc271)'],
  ]),
  finish: choices([
    ['polished','高亮拋光','highly polished'], ['mirror','鏡面','mirror-finished'],
    ['matte','柔霧面','matte'], ['brushed','拉絲','brushed'],
    ['hammered','錘紋','hammered'], ['antique','仿舊','antiqued'],
    ['engraved','雕花','engraved'], ['frosted','磨砂','frosted'],
  ]),
  gem: choices([
    ['clear','透明無色','clear','#F1F6FA'], ['ruby','紅寶石色','ruby red','#A91131'],
    ['emerald','祖母綠','emerald green','#008F5D'], ['sapphire','藍寶石色','sapphire blue','#174BB8'],
    ['aqua','海水藍','aquamarine blue','#72D6D0'], ['ice','冰藍色','icy blue','#B9E4F5'],
    ['amethyst','紫水晶色','amethyst purple','#9966CC'], ['lavender','淺紫色','pale lavender','#D2B5ED'],
    ['pink','粉紅色','soft pink','#F4B6C2'], ['rose','玫瑰紅','deep rose pink','#D64B76'],
    ['champagne','香檳色','champagne','#E8D29D'], ['amber','琥珀色','warm amber','#D98D24'],
    ['citrine','黃水晶色','citrine yellow','#F2D35C'], ['black','黑色','jet black','#161616'],
    ['rainbow','彩虹幻彩','iridescent multicolor','linear-gradient(120deg,#aaebee,#ebdaff,#f9d594)'],
  ]),
  pearl: choices([
    ['white','經典白','white','#FAFAFA'], ['ivory','象牙白','ivory','#FFFFF0'],
    ['cream','奶油白','creamy white','#FFF7DF'], ['champagne','香檳色','champagne','#ECD6B2'],
    ['pink','淡粉色','blush pink','#F4D1D6'], ['lavender','淡紫色','lavender','#DACEEC'],
    ['gray','銀灰色','silvery gray','#ADB5BC'], ['black','黑珍珠','black','#252830'],
    ['peacock','孔雀綠黑珍珠','dark peacock-green iridescent','#184843'],
  ]),
  material: choices([
    ['metal','純金屬','metal'], ['mesh','金屬網','metal mesh'],
    ['rhinestone','水鑽','rhinestone'], ['diamond','鑽石','diamond'],
    ['gem','切面寶石','faceted gemstone'], ['cabochon','圓頂寶石','cabochon gemstone'],
    ['jade','玉石','jade'], ['agate','瑪瑙','agate'], ['opal','蛋白石','opal'],
    ['crystal','切面水晶','faceted crystal'], ['clear-crystal','透明水晶','transparent crystal'],
    ['pearl','珍珠','small pearl'], ['nacre','珍珠母貝','mother-of-pearl'],
    ['enamel','琺瑯','enamel'], ['glass','玻璃','glass'], ['acrylic','壓克力','acrylic'],
    ['resin','樹脂','resin'], ['leather','光滑皮革','smooth leather'],
    ['pebbled','荔枝紋皮革','pebbled leather'], ['patent','漆皮','patent leather'],
    ['suede','麂皮','suede'], ['distressed','復古皮革','distressed leather'],
    ['croc','鱷魚紋壓花皮革','crocodile-embossed leather'],
    ['snake','蛇紋壓花皮革','snakeskin-embossed leather'],
    ['satin','緞面','satin'], ['velvet','絲絨','velvet'], ['lace','蕾絲','lace'],
    ['chiffon','雪紡','chiffon'], ['cord','編織繩','braided cord'],
    ['canvas','帆布','canvas'], ['nylon','尼龍織帶','woven nylon'],
    ['fringe','流蘇','silk fringe'], ['beads','細珠','tiny uniform beads'],
  ]),
});

export function jewelryFields(shape, material) {
  if (!shape.materials.includes(material) || !jewelryOptions.material.some(row => row.id === material)) {
    throw new RangeError('此款不適用所選材質');
  }
  const fields = shape.materials.length > 1 ? ['material'] : [];
  const metallic = ['metal', 'mesh'].includes(material);
  if (shape.metal || metallic) fields.push('metal', 'finish');
  if (material === 'pearl') fields.push('pearl');
  else if (['rhinestone','diamond','gem','cabochon','crystal','clear-crystal'].includes(material)) fields.push('gem');
  else if (!metallic && material !== 'nacre') fields.push('color');
  if (shape.sizes?.length && !shape.fixedSize && (shape.sizeFrame || !['pearl','beads'].includes(material))) fields.push('size');
  return fields;
}
