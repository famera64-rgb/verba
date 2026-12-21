// Reviewed teaching copy for a particular sense and related word. Public
// glosses and example keys stay unchanged. A changed gloss needs a new review.
type Contrast = readonly [expression: string, meaning: string];
type Review = {
  target: string;
  original: string;
  gloss: string;
  contrast?: readonly Contrast[];
};

const borrowing: readonly Contrast[] = [
  ["borrow something from someone", "向某人借入某物"],
  ["lend something to someone", "把某物借给某人"],
];

const glosses:Record<string,{original:string;gloss:string}>={
  "9e68f6c07efd38f552ef2fef": {original:"借", gloss:"借出，借给"},
  "8077adb2e88252419ed1caf8": {original:"味", gloss:"滋味"},
  f4b63fdbec2d82012b256eb4: {original:"汽", gloss:"蒸气"},
};

export function reviewedSenseGloss(id:string,original:string){
  const row=glosses[id];
  return row?.original===original?row.gloss:original;
}

const reviews: Record<string, Review[]> = {
  db5475deca31415c40d79965: [
    {target:"lend", ...glosses["9e68f6c07efd38f552ef2fef"], contrast:borrowing},
  ],
  "9e68f6c07efd38f552ef2fef": [
    {target:"borrow", original:"借入，借用", gloss:"借入，借用", contrast:borrowing},
  ],
  e5cc8f9817c4997792272efc: [
    {target:"flavour", ...glosses["8077adb2e88252419ed1caf8"]},
  ],
  "5c5f0c6810991cb76cb02a2f": [
    {target:"vapor", ...glosses.f4b63fdbec2d82012b256eb4},
  ],
};

export function reviewedRelation(source: string, target: string, original: string) {
  return reviews[source]?.find(row=>row.target===target && row.original===original);
}
