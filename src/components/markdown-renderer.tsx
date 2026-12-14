// ① ライブラリをimport
import ReactMarkdown from "react-markdown";

// ② Propsの型を定義
type MarkdownRendererProps = {
  content: string;
};

// ③ コンポーネントの定義
export const MarkdownRenderer = ({
  content,
}: MarkdownRendererProps) => {
  return (
    <div className="prose max-w-none dark:prose-invert">
      <ReactMarkdown>
        {content}
      </ReactMarkdown>
    </div>
  );
};