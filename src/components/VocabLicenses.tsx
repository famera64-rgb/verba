export function VocabLicenses() {
  return (
    <details style={{ marginTop: 16, lineHeight: 1.8, overflowWrap: "anywhere" }}>
      <summary style={{cursor:"pointer"}}>数据来源与许可</summary>
      <p>补充音标取自 <a href="https://github.com/open-dict-data/ipa-dict">IPA Dictionary</a>，按词头筛选。<a href="/licenses/ipa-dict.txt">项目许可</a>。美音源自 Lingliang Zhang 的 cmudict-ipa 和 Carnegie Mellon University 的 CMUdict（<a href="/licenses/ipa-us.txt">MIT</a>、<a href="/licenses/cmudict.txt">CMU 许可</a>）。英音源自 leoboiko 的 <a href="https://github.com/leoboiko/ipacards">ipacards</a>，筛选后的独立数据沿用 <a href="/licenses/ipa-uk.txt">GPL 3.0</a>。下载可编辑的 <a href="/licenses/ipa-UK-data.txt">英音数据</a>、<a href="/licenses/ipa-US-data.txt">美音数据</a>。</p>
      <p>候选例句由 <a href="https://www.manythings.org/anki/">ManyThings</a> 整理自 <a href="https://tatoeba.org/">Tatoeba</a>，依据 <a href="https://creativecommons.org/licenses/by/2.0/fr/">CC BY 2.0 FR</a> 筛选，保留原句编号与作者。<a href="/licenses/manythings.txt">来源说明</a></p>
      <p>考试分类、部分音标、释义与变形来自 <a href="https://github.com/skywind3000/ECDICT">ECDICT</a>，经筛选整理，考试范围仅供参考。<a href="/licenses/ecdict.txt">MIT 许可</a></p>
      <p>开放词书采用 Browne、Culligan 编制的 <a href="https://www.newgeneralservicelist.com/ngsl-spoken">NGSL-S</a>，以及两人与 Phillips 编制的 <a href="https://www.newgeneralservicelist.com/new-general-service-list">NGSL</a> 和 <a href="https://www.newgeneralservicelist.com/new-academic-word-list">NAWL</a>。取 1.2 版词头，转小写并按排名排序，整理词表按 <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> 共享。</p>
      <p>分级参考 <a href="https://github.com/openlanguageprofiles/olp-en-cefrj">Open Language Profiles</a>。The CEFR-J Wordlist Version 1.5, compiled by Yukio Tono, Tokyo University of Foreign Studies, © Tono Laboratory at TUFS. C1/C2 采用 Octanove Labs 的 Octanove Vocabulary Profile 1.0。拆分异体词、转小写并整理词性，Octanove 部分按 <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> 共享。</p>
      <p>部分英文释义、近义词与反义词整理自 Princeton University WordNet 和 Open English Wordnet team 的 <a href="https://github.com/globalwordnet/english-wordnet">Open English Wordnet 2025</a>。按词义筛选、提取并重排。<a href="/licenses/wordnet.txt">Princeton 许可</a> · <a href="/licenses/oewn.txt">Open English Wordnet 许可</a></p>
      <p>部分搭配节选自 EnglishCue (2026). <a href="https://englishcue.app/datasets/english-collocations">English collocations dataset</a>，按词头筛选去重。上述开放词义与搭配资源采用 <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>，原始 WordNet 数据另遵循其许可。以上来源方未对本站作出背书。</p>
    </details>
  );
}
