import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export const MarkDownConverter = (props) => {
    const {text} = props;

    return (
        <Markdown
            components={{
                
            }}
            remarkPlugins={[remarkGfm]}
        >{text}</Markdown>
    )
}