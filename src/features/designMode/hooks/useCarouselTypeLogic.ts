import { useState, useEffect, useCallback } from 'react';
import type { CarouselType, UpdateSettingFn, PreviewStateFn } from '../types/designMode.types';

export interface UseCarouselTypeLogicParams {
    initCarouselType: CarouselType;
    updateSetting: UpdateSettingFn;
    setPreviewState: PreviewStateFn;
}

export interface UseCarouselTypeLogicReturn {
    selected: CarouselType;
    handleCarouselTypeClick: (value: string) => void;
}

export const useCarouselTypeLogic = ({
    initCarouselType,
    updateSetting,
    setPreviewState,
}: UseCarouselTypeLogicParams): UseCarouselTypeLogicReturn => {
    // Carousel type state
    const [selected, setSelected] = useState<CarouselType>(initCarouselType);

    // Initialize selected when initCarouselType changes
    useEffect(() => {
        setSelected(initCarouselType);
    }, [initCarouselType]);

    // Business logic handler
    const handleCarouselTypeClick = useCallback((value: string) => {
        updateSetting('carouselType', value);
        setSelected(value as CarouselType);
        setPreviewState('carousel');
    }, [updateSetting, setPreviewState]);

    return {
        selected,
        handleCarouselTypeClick,
    };
};
