import type { Example } from '../types/designMode.types';

export const exampleManager = {
    validateExample: (text: string): { isValid: boolean; error: string | null } => {
        if (text.length < 1) {
            return { isValid: false, error: 'designMode.inputLengthError' };
        }
        if (text.length > 30) {
            return { isValid: false, error: 'designMode.inputLengthError' };
        }
        return { isValid: true, error: null };
    },

    createExample: (id: number, text: string): Example => {
        const { isValid, error } = exampleManager.validateExample(text);
        return {
            id,
            text,
            generating: false,
            error: !isValid,
            lengthError: Boolean(error),
        };
    },

    createGeneratingExample: (id: number, generatingText: string): Example => ({
        id,
        text: generatingText,
        generating: true,
        error: false,
        lengthError: false,
    }),

    updateExampleText: (examples: Example[], id: number, text: string): Example[] => {
        const { isValid, error } = exampleManager.validateExample(text);
        return examples.map(ex => 
            ex.id === id
                ? { ...ex, text, error: !isValid, lengthError: Boolean(error) }
                : ex
            );
    },

    handleGenerationSuccess: (examples: Example[], id: number, newText: string | null): Example[] => {
        return examples.map(ex => 
            ex.id === id
                ? newText
                ? exampleManager.createExample(id, newText)
                : { ...ex, text: '', generating: false, error: true, lengthError: false }
                : ex
            );
    },

    handleGenerationError: (examples: Example[], id: number): Example[] => {
        return examples.map(ex => 
            ex.id === id
                ? { ...ex, text: '', generating: false, error: true, lengthError: false }
                : ex
            );
    },

    canAddExample: (examples: Example[]): boolean => examples.length < 7,
    canDeleteExample: (examples: Example[]): boolean => examples.length > 3,
};