"use client";

import { useState } from "react";

import { SpeakingStudio } from "./SpeakingStudio";
import { VerbaSegmented } from "./ui/VerbaMotion";

// Local layout fixtures only. The study plan and dictionary stay untouched.
const words = `adapt horizon curious journey sustainable resilient communication
interconnectedness responsibility interdisciplinary climate forest ocean research
community opportunity education language recognize transport distant
portable decision practice creative city culture destination
neighborhood population internationalization conservation understanding development accessibility
volunteer policy vocabulary technology confidence expedition adventure
entertainment extraordinary organization imagination comfortable experience navigation
architecture challenge environment memory photograph biodiversity recommendation
pronunciation curiosity collaboration independent strategy concentration discovery
professional achievement conversation astronomy possibility paragraph familiarity
transportation representation progress introduction measurement remarkable friendship
circumstance celebration journal competition productivity entrepreneurship leadership
observation workshop exhibition promotion contribution landscape negotiation
context explanation subscription festival flexibility knowledge station
electricity business solution entrance geography government presentation
museum appointment music literature mathematical village newspaper
weekend supermarket administration translation chemistry medicine important
manufacturing`.split(/\s+/);

type Props = React.ComponentProps<typeof SpeakingStudio>;

export function SpeakingPreview({ plan, ...props }: Props) {
  const [count, setCount] = useState("120");
  if (!plan) return <p>正在准备演示词汇…</p>;
  const example = plan.candidates[0] ?? plan.queue.learn[0] ?? plan.queue.review[0];
  if (!example) return <p>演示需要词库里至少有一个候选词。</p>;
  const candidates = words.slice(0, Number(count)).map((word, index) => ({
    ...example,
    band: "B1",
    word,
    id: -index - 1,
    meaningZh: "口语布局演示词",
    kind: "pending" as const,
    rank: 8,
  }));
  return (
    <div style={{ display: "flex", height: "100%", flexDirection: "column", gap: 8 }}>
      <div className="vb-row">
        <span>候选词演示</span>
        <VerbaSegmented label="演示词量" value={count} onChange={setCount}
          options={["6", "30", "120"].map(value => ({ value, label: value + " 词" }))} />
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        <SpeakingStudio key={count} {...props} plan={{ ...plan, candidates }} preview />
      </div>
    </div>
  );
}
