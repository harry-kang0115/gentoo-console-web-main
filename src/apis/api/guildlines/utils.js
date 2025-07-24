export const handleSendGuidelineUpdate = (promptInput) => {
    const iframe = document.getElementById('chat-preview-mobile');
    if (iframe) {
        iframe.contentWindow.postMessage({
            type: 'guidelineUpdate',
            id: promptInput.id,
            content: promptInput.answer,
            title: promptInput.condition,
        }, '*');
    }
};

export const handleSendResetQuery = () => {
    const iframe = document.getElementById('chat-preview-mobile');
    if (iframe) {
        iframe.contentWindow.postMessage({
            type: 'resetQuery',
        }, '*');
    }
};

export const handleSendTutorialMessage = (message) => {
    const iframe = document.getElementById('chat-preview-mobile');
    if (iframe) {
        iframe.contentWindow.postMessage({
            type: 'sendSampleText',
            text: message,
        }, '*');
    }
};
