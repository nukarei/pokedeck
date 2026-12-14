type ContentField = {
  name: string;
  label: string;
  required: boolean;
};

export const categoryLabels = {
  deck_intro: "デッキ紹介",
  tournament: "大会振り返り",
  deck_advice: "デッキ相談",
  card_analysis: "カード考察",
  deck_update: "デッキ更新",
}as const;

export const categoryFields: Record<string, ContentField[]> = {
  deck_intro: [
    {
      name: "background",
      label: "構築の経緯",
      required: true,
    },
    {
      name: "strategy",
      label: "基本的な立ち回り",
      required: true,
    },
  ],

  tournament: [
    {
      name: "eventName",
      label: "大会名",
      required: true,
    },
    {
      name: "result",
      label: "成績",
      required: true,
    },
  ],
};

export const articleStatusLabels = {
    draft: "下書き",
    published: "公開済み",
    private: "非公開",
} as const;