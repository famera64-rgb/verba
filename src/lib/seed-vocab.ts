import type { WordExample } from "./types";

export interface SeedWord {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaningZh: string;
  meaningEn: string;
  topic: string;
  band: string;
  collocations: string[];
  examples: WordExample[];
  synonyms: string[];
}

export const SEED_VOCAB: SeedWord[] = [
  // Environment & Urbanization
  {
    word: "mitigate",
    phonetic: "/ˈmɪt.ɪ.ɡeɪt/",
    partOfSpeech: "v.",
    meaningZh: "缓解，减轻（不良影响或风险）",
    meaningEn: "to make something less harmful, unpleasant, or bad",
    topic: "Environment",
    band: "Band 7.5",
    collocations: ["mitigate climate change", "mitigate the impact of", "mitigate potential risks"],
    examples: [
      {
        en: "Expanding urban green spaces is an effective strategy to mitigate the heat island effect in major cities.",
        zh: "扩大城市绿地是缓解大城市热岛效应的有效策略。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Governments must invest in early warning systems to mitigate the damage caused by extreme weather.",
        zh: "政府必须投资预警系统，以减轻极端天气造成的破坏。",
        context: "IELTS Reading",
      },
    ],
    synonyms: ["alleviate", "lessen", "curb"],
  },
  {
    word: "sustainable",
    phonetic: "/səˈsteɪ.nə.bəl/",
    partOfSpeech: "adj.",
    meaningZh: "可持续的，环保且能长期维持的",
    meaningEn: "able to continue over a period of time without causing damage to the environment",
    topic: "Environment",
    band: "Band 6.5",
    collocations: ["sustainable development", "economically sustainable", "sustainable alternatives"],
    examples: [
      {
        en: "Transitioning to renewable energy is essential for building a truly sustainable economy.",
        zh: "向可再生能源转型对于建设真正可持续的经济至关重要。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Consumers are increasingly willing to pay a premium for sustainable packaging.",
        zh: "消费者越来越愿意为环保可持续包装支付溢价。",
        context: "IELTS Speaking Part 3",
      },
    ],
    synonyms: ["viable", "eco-friendly", "renewable"],
  },
  {
    word: "deplete",
    phonetic: "/dɪˈpliːt/",
    partOfSpeech: "v.",
    meaningZh: "耗尽，大量消耗（资源、储备）",
    meaningEn: "to reduce something in size or amount, especially supplies of energy or resources",
    topic: "Environment",
    band: "Band 7.5",
    collocations: ["deplete natural resources", "severely depleted", "deplete groundwater reserves"],
    examples: [
      {
        en: "Unchecked industrial growth has rapidly depleted fossil fuel reserves over the past century.",
        zh: "过去一个世纪里，毫无节制的工业增长迅速耗尽了化石燃料储备。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Intensive farming practices can deplete the soil of vital nutrients.",
        zh: "集约化农业耕作会耗尽土壤中的关键养分。",
        context: "IELTS Reading",
      },
    ],
    synonyms: ["exhaust", "drain", "diminish"],
  },
  {
    word: "exacerbate",
    phonetic: "/ɪɡˈzæs.ə.beɪt/",
    partOfSpeech: "v.",
    meaningZh: "使恶化，加剧（问题、矛盾）",
    meaningEn: "to make something that is already bad even worse",
    topic: "Environment",
    band: "Band 8.0",
    collocations: ["exacerbate the problem", "exacerbate inequality", "exacerbate air pollution"],
    examples: [
      {
        en: "Rapid urbanization without adequate public transit only serves to exacerbate traffic congestion.",
        zh: "缺乏充足公共交通的快速城市化只会加剧交通拥堵。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Prolonged droughts have exacerbated food shortages across the region.",
        zh: "持续的干旱加剧了该地区的粮食短缺。",
        context: "IELTS Reading",
      },
    ],
    synonyms: ["aggravate", "worsen", "intensify"],
  },
  {
    word: "biodiversity",
    phonetic: "/ˌbaɪ.əʊ.daɪˈvɜː.sə.ti/",
    partOfSpeech: "n.",
    meaningZh: "生物多样性",
    meaningEn: "the number and types of plants and animals that exist in a particular area or in the world",
    topic: "Environment",
    band: "Band 7.0",
    collocations: ["preserve biodiversity", "loss of biodiversity", "rich biodiversity"],
    examples: [
      {
        en: "Deforestation poses a direct threat to global biodiversity by destroying irreplaceable habitats.",
        zh: "森林砍伐通过破坏不可替代的栖息地，对全球生物多样性构成直接威胁。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Marine reserves play a crucial role in restoring coastal biodiversity.",
        zh: "海洋保护区在恢复沿海生物多样性方面发挥着关键作用。",
        context: "IELTS Reading",
      },
    ],
    synonyms: ["ecological variety", "ecosystem richness"],
  },
  {
    word: "resilient",
    phonetic: "/rɪˈzɪl.jənt/",
    partOfSpeech: "adj.",
    meaningZh: "有韧性的，能迅速恢复的",
    meaningEn: "able to recover quickly after something unpleasant such as shock, injury, or crisis",
    topic: "Environment",
    band: "Band 7.5",
    collocations: ["climate-resilient infrastructure", "resilient communities", "remarkably resilient"],
    examples: [
      {
        en: "Coastal cities are redesigning their drainage systems to become more resilient to rising sea levels.",
        zh: "沿海城市正在重新设计排水系统，以增强应对海平面上升的韧性。",
        context: "IELTS Reading",
      },
      {
        en: "Small businesses proved surprisingly resilient despite supply chain disruptions.",
        zh: "尽管供应链中断，小企业还是表现出了惊人的韧性。",
        context: "IELTS Speaking Part 3",
      },
    ],
    synonyms: ["adaptable", "robust", "tough"],
  },

  // Technology & Innovation
  {
    word: "ubiquitous",
    phonetic: "/juːˈbɪk.wɪ.təs/",
    partOfSpeech: "adj.",
    meaningZh: "无处不在的，极其普遍的",
    meaningEn: "seeming to be everywhere or in several places at the same time",
    topic: "Technology",
    band: "Band 8.0",
    collocations: ["become ubiquitous", "ubiquitous presence", "ubiquitous smartphones"],
    examples: [
      {
        en: "Smartphones have become so ubiquitous that many people struggle to imagine daily life without them.",
        zh: "智能手机已经变得无处不在，以至于许多人难以想象没有它们的日常生活。",
        context: "IELTS Speaking Part 3",
      },
      {
        en: "Contactless payment systems are now ubiquitous across urban retail stores.",
        zh: "非接触式支付系统如今在城市零售商店中随处可见。",
        context: "IELTS Writing Task 2",
      },
    ],
    synonyms: ["omnipresent", "pervasive", "widespread"],
  },
  {
    word: "disruptive",
    phonetic: "/dɪsˈrʌp.tɪv/",
    partOfSpeech: "adj.",
    meaningZh: "颠覆性的；破坏性的，引起混乱的",
    meaningEn: "changing the traditional way an industry operates, especially in a new and effective way",
    topic: "Technology",
    band: "Band 7.5",
    collocations: ["disruptive technology", "disruptive innovation", "disruptive behavior"],
    examples: [
      {
        en: "Generative AI is widely regarded as one of the most disruptive technologies of the twenty-first century.",
        zh: "生成式人工智能被广泛视为二十一世纪最具颠覆性的技术之一。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "While disruptive innovations create efficiency, they often displace traditional jobs in the short term.",
        zh: "尽管颠覆性创新提升了效率，但在短期内往往会取代传统岗位。",
        context: "IELTS Reading",
      },
    ],
    synonyms: ["groundbreaking", "transformative", "unsettling"],
  },
  {
    word: "obsolete",
    phonetic: "/ˌɒb.səlˈiːt/",
    partOfSpeech: "adj.",
    meaningZh: "过时的，被淘汰的",
    meaningEn: "not in use any more, having been replaced by something newer and better",
    topic: "Technology",
    band: "Band 7.5",
    collocations: ["render obsolete", "become obsolete", "obsolete equipment"],
    examples: [
      {
        en: "Rapid advancements in automation may render certain repetitive manual jobs obsolete.",
        zh: "自动化的快速发展可能会使某些重复性的体力工作被淘汰。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Digital streaming platforms have largely made physical DVD rentals obsolete.",
        zh: "数字流媒体平台在很大程度上让实体 DVD 租赁成为了历史。",
        context: "IELTS Speaking Part 3",
      },
    ],
    synonyms: ["outdated", "antiquated", "outmoded"],
  },
  {
    word: "streamline",
    phonetic: "/ˈstriːm.laɪn/",
    partOfSpeech: "v.",
    meaningZh: "精简，优化（流程以提高效率）",
    meaningEn: "to improve the effectiveness of an organization or process by making it simpler and faster",
    topic: "Technology",
    band: "Band 7.5",
    collocations: ["streamline the workflow", "streamline administrative procedures", "streamline operations"],
    examples: [
      {
        en: "Cloud software allows remote teams to streamline collaboration across different time zones.",
        zh: "云软件使远程团队能够跨时区优化协作流程。",
        context: "IELTS Speaking Part 1",
      },
      {
        en: "Hospitals are adopting digital records to streamline patient admissions and reduce waiting times.",
        zh: "医院正在采用电子病历，以精简接诊流程并缩短候诊时间。",
        context: "IELTS Reading",
      },
    ],
    synonyms: ["optimize", "simplify", "modernize"],
  },
  {
    word: "surveillance",
    phonetic: "/səˈveɪ.ləns/",
    partOfSpeech: "n.",
    meaningZh: "监控，监视",
    meaningEn: "the careful watching of a person or place, especially by the police or technology systems",
    topic: "Technology",
    band: "Band 7.0",
    collocations: ["mass surveillance", "under constant surveillance", "surveillance cameras"],
    examples: [
      {
        en: "Critics argue that widespread facial recognition surveillance infringes upon citizens' right to privacy.",
        zh: "批评者认为，大范围的人脸识别监控侵犯了公民的隐私权。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Supporters claim that public surveillance helps deter street crime.",
        zh: "支持者声称公共监控有助于震慑街头犯罪。",
        context: "IELTS Speaking Part 3",
      },
    ],
    synonyms: ["monitoring", "observation", "scrutiny"],
  },
  {
    word: "algorithm",
    phonetic: "/ˈæl.ɡə.rɪ.ðəm/",
    partOfSpeech: "n.",
    meaningZh: "算法",
    meaningEn: "a set of mathematical instructions or rules used by a computer to solve problems or recommend content",
    topic: "Technology",
    band: "Band 7.0",
    collocations: ["recommendation algorithm", "algorithmic bias", "driven by algorithms"],
    examples: [
      {
        en: "Social media algorithms often reinforce users' existing beliefs by filtering out opposing viewpoints.",
        zh: "社交媒体算法常常通过过滤相反观点来强化用户既有的观念。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Transparent algorithms are essential when AI is used in hiring or medical diagnosis.",
        zh: "当人工智能应用于招聘或医疗诊断时，透明的算法至关重要。",
        context: "IELTS Reading",
      },
    ],
    synonyms: ["computational rule", "automated logic"],
  },

  // Education & Learning
  {
    word: "foster",
    phonetic: "/ˈfɒs.tər/",
    partOfSpeech: "v.",
    meaningZh: "培养，促进（能力、环境、合作）",
    meaningEn: "to encourage the development or growth of ideas, feelings, or skills",
    topic: "Education",
    band: "Band 7.5",
    collocations: ["foster critical thinking", "foster creativity", "foster a sense of belonging"],
    examples: [
      {
        en: "Interactive classrooms are far more likely to foster independent thinking than rote memorization.",
        zh: "与死记硬背相比，互动式课堂更有可能培养独立思考能力。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Extracurricular clubs foster teamwork and communication skills among adolescents.",
        zh: "课外社团能培养青少年的团队合作与沟通能力。",
        context: "IELTS Speaking Part 3",
      },
    ],
    synonyms: ["cultivate", "nurture", "promote"],
  },
  {
    word: "curriculum",
    phonetic: "/kəˈrɪk.jə.ləm/",
    partOfSpeech: "n.",
    meaningZh: "课程体系，全部课程",
    meaningEn: "the subjects studied in a school, college, etc. and what each subject includes",
    topic: "Education",
    band: "Band 6.5",
    collocations: ["national curriculum", "broaden the curriculum", "integrate into the curriculum"],
    examples: [
      {
        en: "Many educators advocate integrating financial literacy into the secondary school curriculum.",
        zh: "许多教育工作者主张将金融素养纳入中学课程体系。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "An overly rigid curriculum can leave little room for students to explore personal interests.",
        zh: "过于僵化的课程体系可能几乎不给学生留出探索个人兴趣的空间。",
        context: "IELTS Speaking Part 3",
      },
    ],
    synonyms: ["syllabus", "course of study", "program"],
  },
  {
    word: "cognitive",
    phonetic: "/ˈkɒɡ.nə.tɪv/",
    partOfSpeech: "adj.",
    meaningZh: "认知的，思维理解相关的",
    meaningEn: "connected with thinking or conscious mental processes",
    topic: "Education",
    band: "Band 7.5",
    collocations: ["cognitive development", "cognitive load", "cognitive flexibility"],
    examples: [
      {
        en: "Learning a second language has been shown to enhance cognitive flexibility well into adulthood.",
        zh: "研究表明，学习第二语言甚至在成年后也能持续提升认知灵活性。",
        context: "IELTS Reading",
      },
      {
        en: "Excessive screen time before bed can impair children's sleep and cognitive performance.",
        zh: "睡前过度使用电子屏幕会损害儿童的睡眠与认知表现。",
        context: "IELTS Writing Task 2",
      },
    ],
    synonyms: ["mental", "intellectual", "perceptual"],
  },
  {
    word: "pedagogy",
    phonetic: "/ˈped.ə.ɡɒdʒ.i/",
    partOfSpeech: "n.",
    meaningZh: "教学法，教育学方法",
    meaningEn: "the study of the methods and activities of teaching",
    topic: "Education",
    band: "Band 8.0",
    collocations: ["modern pedagogy", "student-centered pedagogy", "pedagogical approach"],
    examples: [
      {
        en: "Digital tools are most effective when paired with thoughtful, student-centered pedagogy.",
        zh: "数字工具只有在与经过深思熟虑、以学生为中心的教学法相结合时才最有效。",
        context: "IELTS Reading",
      },
      {
        en: "Universities are rethinking traditional lecture-based pedagogy in favor of active workshops.",
        zh: "大学正在反思传统的讲授式教学法，转而采用互动研讨会。",
        context: "IELTS Writing Task 2",
      },
    ],
    synonyms: ["teaching methodology", "instruction", "didactics"],
  },
  {
    word: "proficiency",
    phonetic: "/prəˈfɪʃ.ən.si/",
    partOfSpeech: "n.",
    meaningZh: "熟练程度，精通",
    meaningEn: "the fact of having the skill and experience for doing something",
    topic: "Education",
    band: "Band 7.0",
    collocations: ["language proficiency", "achieve high proficiency", "proficiency test"],
    examples: [
      {
        en: "Consistent speaking practice is the fastest route to genuine English proficiency.",
        zh: "持续的口语练习是达到真正英语熟练程度的最快途径。",
        context: "IELTS Speaking Part 1",
      },
      {
        en: "Employers increasingly value digital proficiency alongside traditional academic credentials.",
        zh: "雇主越来越看重与传统学历并重的数字技能熟练度。",
        context: "IELTS Writing Task 2",
      },
    ],
    synonyms: ["competence", "mastery", "fluency"],
  },
  {
    word: "discern",
    phonetic: "/dɪˈsɜːn/",
    partOfSpeech: "v.",
    meaningZh: "辨别，洞察，识别出",
    meaningEn: "to see, recognize, or understand something that is not clear",
    topic: "Education",
    band: "Band 8.0",
    collocations: ["discern truth from fiction", "discern subtle nuances", "hard to discern"],
    examples: [
      {
        en: "Media literacy courses help students discern credible journalism from online misinformation.",
        zh: "媒介素养课程帮助学生辨别可信新闻与网络虚假信息。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Reading widely enables learners to discern subtle nuances in tone and grammar.",
        zh: "广泛阅读使学习者能够洞察语气和语法中的微妙差别。",
        context: "IELTS Reading",
      },
    ],
    synonyms: ["distinguish", "perceive", "detect"],
  },

  // Society & Culture
  {
    word: "cohesion",
    phonetic: "/kəʊˈhiː.ʒən/",
    partOfSpeech: "n.",
    meaningZh: "凝聚力，紧密结合；文章连贯性",
    meaningEn: "the situation when the members of a group or society are united",
    topic: "Society",
    band: "Band 7.5",
    collocations: ["social cohesion", "community cohesion", "coherence and cohesion"],
    examples: [
      {
        en: "Shared public spaces such as libraries and parks play a vital role in strengthening social cohesion.",
        zh: "图书馆和公园等共享公共空间在增强社会凝聚力方面起着至关重要的作用。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Widening economic gaps can gradually erode trust and cohesion within a community.",
        zh: "不断扩大的经济差距会逐渐侵蚀社区内的信任与凝聚力。",
        context: "IELTS Reading",
      },
    ],
    synonyms: ["unity", "solidarity", "integration"],
  },
  {
    word: "disparity",
    phonetic: "/dɪˈspær.ə.ti/",
    partOfSpeech: "n.",
    meaningZh: "显著差距，不平等",
    meaningEn: "a lack of equality or similarity, especially in a way that is not fair",
    topic: "Society",
    band: "Band 7.5",
    collocations: ["income disparity", "bridge the disparity", "regional disparity"],
    examples: [
      {
        en: "Targeted funding for rural schools is necessary to narrow the educational disparity between regions.",
        zh: "对农村学校的定向拨款对于缩小地区间的教育差距是必要的。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "The report highlighted a stark disparity in healthcare access across age groups.",
        zh: "该报告强调了不同年龄群体在医疗资源获取方面的明显差距。",
        context: "IELTS Reading",
      },
    ],
    synonyms: ["inequality", "gap", "imbalance"],
  },
  {
    word: "prevalent",
    phonetic: "/ˈprev.əl.ənt/",
    partOfSpeech: "adj.",
    meaningZh: "普遍存在的，盛行的",
    meaningEn: "existing very commonly or happening frequently",
    topic: "Society",
    band: "Band 7.5",
    collocations: ["increasingly prevalent", "prevalent attitude", "prevalent among young people"],
    examples: [
      {
        en: "Sedentary lifestyles have become increasingly prevalent in modern desk-based economies.",
        zh: "久坐不动的生活方式在现代案头工作为主的经济中变得越来越普遍。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Mental fatigue is particularly prevalent among workers who rarely disconnect from work messages.",
        zh: "精神疲惫在很少断开工作消息的职场人士中尤为普遍。",
        context: "IELTS Speaking Part 3",
      },
    ],
    synonyms: ["widespread", "commonplace", "rampant"],
  },
  {
    word: "altruistic",
    phonetic: "/ˌæl.truˈɪs.tɪk/",
    partOfSpeech: "adj.",
    meaningZh: "利他的，无私关怀他人的",
    meaningEn: "showing a wish to help or bring advantages to others, even if it results in disadvantage for yourself",
    topic: "Society",
    band: "Band 8.0",
    collocations: ["altruistic motives", "altruistic behavior", "purely altruistic"],
    examples: [
      {
        en: "Volunteering is driven not only by altruistic motives but also by a desire for meaningful connection.",
        zh: "志愿服务不仅出于利他动机，也源于人们对建立有意义联系的渴望。",
        context: "IELTS Speaking Part 3",
      },
      {
        en: "Even small altruistic gestures can measurably improve neighborhood trust.",
        zh: "即便是小小的利他善举也能显著提升邻里间的信任。",
        context: "IELTS Reading",
      },
    ],
    synonyms: ["selfless", "philanthropic", "benevolent"],
  },
  {
    word: "pragmatic",
    phonetic: "/præɡˈmæt.ɪk/",
    partOfSpeech: "adj.",
    meaningZh: "务实的，讲究实际效果的",
    meaningEn: "solving problems in a sensible way that suits the conditions that really exist now, rather than obeying fixed theories",
    topic: "Society",
    band: "Band 7.5",
    collocations: ["pragmatic approach", "pragmatic solution", "pragmatic compromise"],
    examples: [
      {
        en: "Policymakers need a pragmatic approach that balances environmental goals with economic realities.",
        zh: "政策制定者需要一种务实的方法，在环保目标与经济现实之间取得平衡。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "She took a pragmatic view of the career change, saving six months of expenses before resigning.",
        zh: "她对转行持务实态度，在辞职前存够了六个月的生活费。",
        context: "IELTS Speaking Part 2",
      },
    ],
    synonyms: ["practical", "realistic", "sensible"],
  },
  {
    word: "nuance",
    phonetic: "/ˈnjuː.ɑːns/",
    partOfSpeech: "n.",
    meaningZh: "细微差别，微妙之处",
    meaningEn: "a very slight difference in appearance, meaning, sound, etc.",
    topic: "Society",
    band: "Band 8.0",
    collocations: ["subtle nuance", "cultural nuances", "lose the nuance"],
    examples: [
      {
        en: "Short-form online debates often strip complex social issues of their essential nuance.",
        zh: "简短的网络争论往往会剥离复杂社会议题中至关重要的细微差别。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Understanding cultural nuances is just as important as mastering grammar when working abroad.",
        zh: "在海外工作时，理解文化细微差别与掌握语法同样重要。",
        context: "IELTS Speaking Part 3",
      },
    ],
    synonyms: ["subtlety", "shade of meaning", "refinement"],
  },

  // Economy & Work
  {
    word: "incentivize",
    phonetic: "/ɪnˈsen.tɪ.vaɪz/",
    partOfSpeech: "v.",
    meaningZh: "激励，通过奖励促使……做某事",
    meaningEn: "to make someone want to do something by offering a reward or advantage",
    topic: "Economy",
    band: "Band 7.5",
    collocations: ["incentivize innovation", "financially incentivize", "tax incentives"],
    examples: [
      {
        en: "Governments can use tax rebates to incentivize companies to adopt cleaner manufacturing processes.",
        zh: "政府可以利用税收减免来激励企业采用更清洁的生产工艺。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Flexible schedules often incentivize employees to stay with an organization longer.",
        zh: "弹性工作制往往能激励员工在公司留任更长时间。",
        context: "IELTS Speaking Part 3",
      },
    ],
    synonyms: ["motivate", "encourage", "spur"],
  },
  {
    word: "lucrative",
    phonetic: "/ˈluː.krə.tɪv/",
    partOfSpeech: "adj.",
    meaningZh: "利润丰厚的，报酬高的",
    meaningEn: "producing a lot of money or profit",
    topic: "Economy",
    band: "Band 7.5",
    collocations: ["lucrative career", "lucrative market", "highly lucrative"],
    examples: [
      {
        en: "Many graduates are drawn to software engineering because it offers both creative work and a lucrative salary.",
        zh: "许多毕业生被软件工程吸引，因为它既提供创造性工作，又有丰厚的薪水。",
        context: "IELTS Speaking Part 1",
      },
      {
        en: "Eco-tourism has emerged as a lucrative source of revenue for coastal regions.",
        zh: "生态旅游已成为沿海地区利润丰厚的收入来源。",
        context: "IELTS Reading",
      },
    ],
    synonyms: ["profitable", "well-paid", "remunerative"],
  },
  {
    word: "allocate",
    phonetic: "/ˈæl.ə.keɪt/",
    partOfSpeech: "v.",
    meaningZh: "分配，拨给（资金、时间、资源）",
    meaningEn: "to give something to someone as their share of a total amount, to use in a particular way",
    topic: "Economy",
    band: "Band 7.0",
    collocations: ["allocate resources", "allocate funds to", "allocate sufficient time"],
    examples: [
      {
        en: "Municipalities must decide how to allocate limited budgets between healthcare, housing, and public transit.",
        zh: "市政府必须决定如何在医疗、住房和公共交通之间分配有限的预算。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "I try to allocate at least thirty minutes every evening to focused English listening and speaking.",
        zh: "我尽量每天晚上分配至少三十分钟进行专注的英语听说练习。",
        context: "IELTS Speaking Part 1",
      },
    ],
    synonyms: ["distribute", "assign", "allot"],
  },
  {
    word: "burnout",
    phonetic: "/ˈbɜːn.aʊt/",
    partOfSpeech: "n.",
    meaningZh: "职业倦怠，身心耗竭",
    meaningEn: "extreme tiredness or mental exhaustion usually caused by working too much",
    topic: "Economy",
    band: "Band 7.0",
    collocations: ["prevent burnout", "suffer from burnout", "workplace burnout"],
    examples: [
      {
        en: "An always-on remote work culture has significantly increased the risk of employee burnout.",
        zh: "随时在线的远程办公文化显著增加了员工职业倦怠的风险。",
        context: "IELTS Writing Task 2",
      },
      {
        en: "Setting clear boundaries between work and personal time is crucial for avoiding burnout.",
        zh: "在工作和个人时间之间划清界限对避免职业倦怠至关重要。",
        context: "IELTS Speaking Part 3",
      },
    ],
    synonyms: ["exhaustion", "fatigue", "overwork"],
  },
  {
    word: "viable",
    phonetic: "/ˈvaɪ.ə.bəl/",
    partOfSpeech: "adj.",
    meaningZh: "可行的，切实能成功的",
    meaningEn: "able to work as intended or able to succeed",
    topic: "Economy",
    band: "Band 7.5",
    collocations: ["economically viable", "viable alternative", "long-term viable"],
    examples: [
      {
        en: "Falling battery costs have finally made electric vehicles a viable alternative for average commuters.",
        zh: "不断下降的电池成本终于使电动汽车成为普通通勤者的可行替代方案。",
        context: "IELTS Reading",
      },
      {
        en: "Without reliable public transport, restricting private cars is rarely a viable policy.",
        zh: "如果没有可靠的公共交通，限制私家车很少会是一项可行的政策。",
        context: "IELTS Writing Task 2",
      },
    ],
    synonyms: ["feasible", "workable", "practical"],
  },
  {
    word: "stagnate",
    phonetic: "/stæɡˈneɪt/",
    partOfSpeech: "v.",
    meaningZh: "停滞不前，不发展",
    meaningEn: "to stay the same and not grow or develop",
    topic: "Economy",
    band: "Band 8.0",
    collocations: ["wages stagnate", "economic stagnation", "stagnate professionally"],
    examples: [
      {
        en: "Workers often change jobs when they feel their skills have begun to stagnate in a repetitive role.",
        zh: "当员工觉得自己的技能在重复性岗位上开始停滞不前时，往往会选择跳槽。",
        context: "IELTS Speaking Part 3",
      },
      {
        en: "Without investment in research, local industries risk allowing productivity to stagnate.",
        zh: "如果没有研发投入，当地产业可能会面临生产力停滞的风险。",
        context: "IELTS Writing Task 2",
      },
    ],
    synonyms: ["plateau", "languish", "stall"],
  },
];

export const SEED_ARTICLE = {
  title: "Designing Resilient Cities in an Era of Ubiquitous Technology",
  topic: "Environment & Technology",
  band: "Band 7.5",
  targetWords: ["mitigate", "sustainable", "ubiquitous", "streamline", "resilient", "pragmatic"],
  content: `As urban populations continue to expand, municipal leaders face mounting pressure to build cities that are both economically vibrant and environmentally sustainable. Rather than relying solely on traditional infrastructure, forward-thinking planners are turning to ubiquitous digital sensors and data analytics to streamline daily operations, from adaptive traffic signals to intelligent water grids.

However, technology alone cannot mitigate the structural challenges posed by climate change. When extreme heatwaves or torrential storms strike, neighborhoods with ample tree canopies and permeable parks consistently prove far more resilient than concrete-heavy districts. Critics therefore argue that policymakers must adopt a pragmatic balance: deploying smart systems where they demonstrably cut waste while allocating substantial funding to ecological restoration.

Ultimately, the cities that thrive over the next half-century will be those that treat digital innovation as a tool to serve human wellbeing rather than an end in itself.`,
};
