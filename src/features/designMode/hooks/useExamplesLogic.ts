import { useState, useEffect, useCallback } from 'react';
import type { Example, UpdateSettingFn, PreviewStateFn } from '../types/designMode.types';

export interface UseExamplesLogicParams {
    initExamples: string[] | undefined;
    updateSetting: UpdateSettingFn;
    setPreviewState: PreviewStateFn;
    setIsNoticeBannerVisible: (visible: boolean) => void;
    generateStartExample: (partnerId: string, count: number) => Promise<{ examples?: string[] }>;
    partnerId: string;
    generatingText: string;
    isFinalPreviewTrained: boolean;
}

export interface UseExamplesLogicReturn {
    examples: Example[];
    handleExampleTextChange: (id: number, text: string) => void;
    handleAddExample: () => void;
    handleDeleteExample: (id: number) => void;
    handleRegenerateExample: (ex: Example) => void;
}

export const useExamplesLogic = ({
    initExamples,
    updateSetting,
    setPreviewState,
    setIsNoticeBannerVisible,
    generateStartExample,
    partnerId,
    generatingText,
    isFinalPreviewTrained,
}: UseExamplesLogicParams): UseExamplesLogicReturn => {
    // Examples state
    const [examples, setExamples] = useState<Example[]>(
        initExamples?.map((text: string, idx: number) => {
            const lengthError = text.length < 1 || text.length > 30;
            return {
                id: idx + 1,
                text,
                generating: false,
                error: false,
                lengthError: lengthError,
            };
        }) || [],
    );

    // Initialize examples when initSettings change
    useEffect(() => {
        const newExamples =
            initExamples?.map((text: string, idx: number) => ({
                id: idx + 1,
                text,
                generating: false,
                error: false,
                lengthError: false,
            })) || [];

        setExamples((prevExamples: Example[]) => {
            const isIdentical =
                prevExamples.length === newExamples.length &&
                prevExamples.every((ex: Example, index: number) => ex.text === newExamples[index].text);

            return isIdentical ? prevExamples : newExamples;
        });
    }, [initExamples]);

    // Update settings and notice banner when examples change
    useEffect(() => {
        if (examples && examples.length > 0) {
            const errorExamples = examples.filter((ex) => ex.error || ex.lengthError);
            setIsNoticeBannerVisible(errorExamples.length !== 0);
            updateSetting(
                'examples',
                examples.map((ex: Example) => ex.text),
            );
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [examples]);

    // Business logic handlers
    const handleAddExample = useCallback(() => {
        setPreviewState('default');
        if (examples.length < 7) {
            const newExample = {
                id: Date.now(),
                text: generatingText,
                generating: true,
                error: false,
                lengthError: false,
            };

            setExamples((prevExamples: Example[]) => [...prevExamples, newExample]);
            generateStartExample(partnerId, 1)
                .then((res) => {
                    const newExampleText = res?.examples?.[0] || null;
                    setExamples((prev: Example[]) =>
                        prev.map((ex: Example) =>
                            ex.id === newExample.id
                                ? newExampleText
                                    ? {
                                          ...ex,
                                          text: newExampleText,
                                          generating: false,
                                          error: false,
                                          lengthError: false,
                                      }
                                    : { ...ex, text: '', generating: false, error: true, lengthError: false }
                                : ex,
                        ),
                    );
                })
                .catch(() => {
                    setExamples((prev: Example[]) =>
                        prev.map((ex: Example) =>
                            ex.id === newExample.id
                                ? { ...ex, text: '', generating: false, error: true, lengthError: false }
                                : ex,
                        ),
                    );
                });
        }
    }, [examples.length, generatingText, setPreviewState]);

    const handleGenerate = useCallback((id: number) => {
        setExamples((prev: Example[]) =>
            prev.map((ex: Example) =>
                ex.id === id
                    ? { ...ex, text: generatingText, generating: true, error: false, lengthError: false }
                    : ex,
            ),
        );
        generateStartExample(partnerId, 1)
            .then((res) => {
                const newExampleText = res?.examples?.[0] || null;
                setExamples((prev: Example[]) =>
                    prev.map((ex: Example) =>
                        ex.id === id
                            ? newExampleText
                                ? {
                                      ...ex,
                                      text: newExampleText,
                                      generating: false,
                                      error: false,
                                      lengthError: false,
                                  }
                                : { ...ex, text: '', generating: false, error: true, lengthError: false }
                            : ex,
                    ),
                );
            })
            .catch(() => {
                setExamples((prev: Example[]) =>
                    prev.map((ex: Example) =>
                        ex.id === id
                            ? { ...ex, text: '', generating: false, error: true, lengthError: false }
                            : ex,
                    ),
                );
            });
    }, [generatingText]);

    const handleDeleteExample = useCallback((id: number) => {
        if (examples?.length > 3) {
            setExamples((prevExamples) => prevExamples.filter((ex) => ex.id !== id));
        }
    }, [examples?.length]);

    const handleRegenerateExample = useCallback((ex: Example) => {
        if (isFinalPreviewTrained) {
            setPreviewState('default');
            handleGenerate(ex.id);
        }
    }, [isFinalPreviewTrained, setPreviewState, handleGenerate]);

    const handleExampleTextChange = useCallback((id: number, text: string) => {
        const lengthError = text.length < 1 || text.length > 30;
        setExamples((prev: Example[]) =>
            prev.map((item: Example) =>
                item.id === id
                    ? {
                          ...item,
                          text: text,
                          error: false,
                          lengthError: lengthError,
                      }
                    : item,
            ),
        );
    }, []);

    return {
        examples,
        handleExampleTextChange,
        handleAddExample,
        handleDeleteExample,
        handleRegenerateExample,
    };
};
