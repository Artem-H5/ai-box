import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css'; // або інша тема

export default function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className='prose max-w-full dark:prose-invert'>
      <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{content}</ReactMarkdown>
    </div>
  );
}
