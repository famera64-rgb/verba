// Keep the original English account seed stable. Resolve translations at display time.
export const seedPhrases = {
  mitigate: {"mitigate climate change":"缓解气候变化", "mitigate the impact of":"减轻……的影响", "mitigate potential risks":"降低潜在风险"},
  sustainable: {"sustainable development":"可持续发展", "economically sustainable":"在经济上可持续的", "sustainable alternatives":"可持续的替代方案"},
  deplete: {"deplete natural resources":"耗尽自然资源", "severely depleted":"严重枯竭的", "deplete groundwater reserves":"耗尽地下水储备"},
  exacerbate: {"exacerbate the problem":"使问题恶化", "exacerbate inequality":"加剧不平等", "exacerbate air pollution":"加重空气污染"},
  biodiversity: {"preserve biodiversity":"保护生物多样性", "loss of biodiversity":"生物多样性丧失", "rich biodiversity":"丰富的生物多样性"},
  resilient: {"climate-resilient infrastructure":"能抵御气候风险的基础设施", "resilient communities":"抗逆能力强的社区", "remarkably resilient":"恢复力极强的"},
  ubiquitous: {"become ubiquitous":"变得无处不在", "ubiquitous presence":"随处可见的身影", "ubiquitous smartphones":"随处可见的智能手机"},
  disruptive: {"disruptive technology":"颠覆性技术", "disruptive innovation":"颠覆性创新", "disruptive behavior":"扰乱秩序的行为"},
  obsolete: {"render obsolete":"使……过时", "become obsolete":"变得过时", "obsolete equipment":"过时的设备"},
  streamline: {"streamline the workflow":"简化工作流程", "streamline administrative procedures":"精简行政手续", "streamline operations":"精简业务流程"},
  surveillance: {"mass surveillance":"大规模监控", "under constant surveillance":"处于持续监控之下", "surveillance cameras":"监控摄像头"},
  algorithm: {"recommendation algorithm":"推荐算法", "algorithmic bias":"算法偏见", "driven by algorithms":"由算法驱动"},
  foster: {"foster critical thinking":"培养批判性思维", "foster creativity":"培养创造力", "foster a sense of belonging":"培养归属感"},
  curriculum: {"national curriculum":"国家课程", "broaden the curriculum":"拓宽课程范围", "integrate into the curriculum":"融入课程"},
  cognitive: {"cognitive development":"认知发展", "cognitive load":"认知负荷", "cognitive flexibility":"认知灵活性"},
  pedagogy: {"modern pedagogy":"现代教学法", "student-centered pedagogy":"以学生为中心的教学法", "pedagogical approach":"教学方法"},
  proficiency: {"language proficiency":"语言熟练程度", "achieve high proficiency":"达到较高的熟练程度", "proficiency test":"水平测试"},
  discern: {"discern truth from fiction":"辨别真假", "discern subtle nuances":"分辨细微差别", "hard to discern":"难以辨别"},
  cohesion: {"social cohesion":"社会凝聚力", "community cohesion":"社区凝聚力", "coherence and cohesion":"连贯与衔接"},
  disparity: {"income disparity":"收入差距", "bridge the disparity":"缩小差距", "regional disparity":"地区差距"},
  prevalent: {"increasingly prevalent":"日益普遍", "prevalent attitude":"普遍的看法", "prevalent among young people":"在年轻人中很常见"},
  altruistic: {"altruistic motives":"利他动机", "altruistic behavior":"利他行为", "purely altruistic":"完全出于利他之心"},
  pragmatic: {"pragmatic approach":"务实的做法", "pragmatic solution":"切实可行的解决方案", "pragmatic compromise":"务实的妥协"},
  nuance: {"subtle nuance":"细微差别", "cultural nuances":"文化上的微妙差异", "lose the nuance":"丢失细微差别"},
  incentivize: {"incentivize innovation":"激励创新", "financially incentivize":"以经济手段激励", "tax incentives":"税收优惠"},
  lucrative: {"lucrative career":"高收入的职业", "lucrative market":"利润丰厚的市场", "highly lucrative":"利润极高的"},
  allocate: {"allocate resources":"分配资源", "allocate funds to":"向……拨款", "allocate sufficient time":"分配充足的时间"},
  burnout: {"prevent burnout":"预防倦怠", "suffer from burnout":"饱受倦怠之苦", "workplace burnout":"职场倦怠"},
  viable: {"economically viable":"经济上可行", "viable alternative":"可行的替代方案", "long-term viable":"长期可行的"},
  stagnate: {"wages stagnate":"工资停滞不涨", "economic stagnation":"经济停滞", "stagnate professionally":"职业发展停滞"},
};

const translations = new Map(Object.values(seedPhrases).flatMap(group => Object.entries(group)));
export function seedPhraseZh(phrase:string):string|undefined {
  return translations.get(phrase.trim().toLowerCase());
}
