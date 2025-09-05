import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import React from 'react';

export const MarkDownConverter = (props) => {
    const {text, className} = props;

    // Type validation and fallback
    if (text === null || text === undefined) {
        return <div className={className} />;
    }

    // Ensure text is a string
    const safeText = typeof text === 'string' ? text : String(text || '');

    // If empty string, return empty div
    if (safeText.trim() === '') {
        return <div className={className} />;
    }

    const CustomP = (props) => {
        // Safely handle children prop
        const rawChildren = props.children;
        const children = Array.isArray(rawChildren) ? rawChildren : [rawChildren];

        const processedChildren = children.flatMap((child, index) => {
            // Handle null, undefined, or empty values
            if (child === null || child === undefined || child === '') {
                return [];
            }

            if (typeof child === 'string' && (child.match(/\*\*/g) || []).length >= 2) {
                const splitList = child.split('**');
                return splitList.map((segment, segmentIndex) => {
                    if (segmentIndex % 2 === 0) {
                        return segment || '';
                    } 
                    return <strong key={`p-${index}-${segmentIndex}`}>{segment}</strong>;
                }).filter(segment => segment !== '');
            }
            
            // Handle React elements and other non-string content properly
            if (React.isValidElement(child)) {
                return child;
            }
            
            // Handle string content
            if (typeof child === 'string') {
                return child;
            }
            
            // Handle numbers and other primitive types
            if (typeof child === 'number' || typeof child === 'boolean') {
                return String(child);
            }
            
            // For complex objects or other types, safely convert or ignore
            if (typeof child === 'object') {
                return '';
            }
            
            return String(child || '');
        }).filter(segment => segment !== '' && segment !== null && segment !== undefined);

        // Clean up props to avoid passing children twice
        const { children: _, ...cleanProps } = props;

        return (
            <p className={className} style={{ whiteSpace: 'normal' }} {...cleanProps}>
                {processedChildren.map((child, index) => 
                    React.isValidElement(child) 
                        ? React.cloneElement(child, { key: `p-child-${index}` })
                        : child
                )}
            </p>
        );
    }

    const CustomUl = (props) => {
        // Safely handle children prop
        const rawChildren = props.children;
        const children = Array.isArray(rawChildren) ? rawChildren : [rawChildren];

        const processedChildren = children.flatMap((child, index) => {
            // Handle null, undefined, or empty values
            if (child === null || child === undefined || child === '') {
                return [];
            }

            if (typeof child === 'string' && (child.match(/\*\*/g) || []).length >= 2) {
                const splitList = child.split('**');
                return splitList.map((segment, segmentIndex) => {
                    if (segmentIndex % 2 === 0) {
                        return segment || '';
                    } 
                    return <strong key={`ul-${index}-${segmentIndex}`}>{segment}</strong>;
                }).filter(segment => segment !== '');
            }
            
            // Handle React elements and other non-string content properly
            if (React.isValidElement(child)) {
                return child;
            }
            
            // Handle string content
            if (typeof child === 'string') {
                return child;
            }
            
            // Handle numbers and other primitive types
            if (typeof child === 'number' || typeof child === 'boolean') {
                return String(child);
            }
            
            // For complex objects or other types, safely convert or ignore
            if (typeof child === 'object') {
                return '';
            }
            
            return String(child || '');
        }).filter(segment => segment !== '' && segment !== null && segment !== undefined);

        // Clean up props to avoid passing children twice
        const { children: _, ...cleanProps } = props;
        
        return (
            <ul 
                className={className}
                style={{ 
                    listStyleType: 'disc', 
                    paddingLeft: '0',
                    whiteSpace: 'normal'
                }} 
                {...cleanProps}
            >
                {processedChildren.map((child, index) => 
                    React.isValidElement(child) 
                        ? React.cloneElement(child, { key: `ul-child-${index}` })
                        : child
                )}
            </ul>
        );
    }

    const CustomLi = (props) => {
        // Safely handle children prop
        const rawChildren = props.children;
        const children = Array.isArray(rawChildren) ? rawChildren : [rawChildren];

        const processedChildren = children.flatMap((child, index) => {
            // Handle null, undefined, or empty values
            if (child === null || child === undefined || child === '') {
                return [];
            }

            if (typeof child === 'string' && (child.match(/\*\*/g) || []).length >= 2) {
                const splitList = child.split('**');
                return splitList.map((segment, segmentIndex) => {
                    if (segmentIndex % 2 === 0) {
                        return segment || '';
                    } 
                    return <strong key={`li-${index}-${segmentIndex}`}>{segment}</strong>;
                }).filter(segment => segment !== '');
            }
            
            // Handle React elements and other non-string content properly
            if (React.isValidElement(child)) {
                return child;
            }
            
            // Handle string content
            if (typeof child === 'string') {
                return child;
            }
            
            // Handle numbers and other primitive types
            if (typeof child === 'number' || typeof child === 'boolean') {
                return String(child);
            }
            
            // For complex objects or other types, safely convert or ignore
            if (typeof child === 'object') {
                return '';
            }
            
            return String(child || '');
        }).filter(segment => segment !== '' && segment !== null && segment !== undefined);

        // Clean up props to avoid passing children twice
        const { children: _, ...cleanProps } = props;

        return (
            <li 
                className={className} 
                style={{ marginLeft: '20px', marginBottom: '4px' }} 
                {...cleanProps}
            >
                {processedChildren.map((child, index) => 
                    React.isValidElement(child) 
                        ? React.cloneElement(child, { key: `li-child-${index}` })
                        : child
                )}
            </li>
        );
    }

    try {
        return (
            <Markdown
                components={{
                    p: CustomP,
                    ul: CustomUl,
                    li: CustomLi,
                }}
                remarkPlugins={[remarkGfm]}
            >
                {safeText}
            </Markdown>
        );
    } catch (error) {
        console.error('MarkdownConverter error:', error);
        // Fallback to simple text rendering
        return (
            <div className={className} style={{ whiteSpace: 'pre-wrap' }}>
                {safeText}
            </div>
        );
    }
}