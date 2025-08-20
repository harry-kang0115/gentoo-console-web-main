import { useState, useEffect, useCallback } from 'react';
import type { 
    ColorCode, 
    UpdateSettingFn, 
    PreviewStateFn,
    ColorPickerChangeEvent
} from '../types/designMode.types';

export interface UseColorLogicParams {
    initColor: Array<ColorCode>;
    updateSetting: UpdateSettingFn;
    setPreviewState: PreviewStateFn;
}

export interface UseColorLogicReturn {
    background: Array<ColorCode>;
    openPicker: boolean[];
    selected: number | null;
    handleChangeComplete: (e: ColorPickerChangeEvent, idx: number) => void;
    handleOpenPicker: (idx: number) => void;
    handleClosePicker: () => void;
}

export const useColorLogic = ({
    initColor,
    updateSetting,
    setPreviewState,
}: UseColorLogicParams): UseColorLogicReturn => {
    // Color states
    const [background, setBackground] = useState<Array<ColorCode>>(initColor);
    const [openPicker, setOpenPicker] = useState<boolean[]>([false, false, false]);
    const [selected, setSelected] = useState<number | null>(null);

    // Initialize colors when initColor changes
    useEffect(() => {
        setBackground(initColor);
        setSelected(null);
    }, [initColor]);

    // Business logic handlers
    const handleChangeComplete = useCallback((e: ColorPickerChangeEvent, idx: number) => {
        const newColor = {
            hex: e.hex,
            rgb: e.rgb,
            red: e.rgb.r,
            green: e.rgb.g,
            blue: e.rgb.b,
            alpha: e.rgb.a,
        };
        const newColorInput = [...initColor];
        newColorInput[idx] = newColor;

        updateSetting('colorCode', newColorInput);
    }, [initColor, updateSetting]);

    const handleOpenPicker = useCallback((idx: number) => {
        let copy = [...openPicker];
        copy = [false, false, false];
        copy[idx] = true;
        setSelected(idx);
        setOpenPicker(copy);
        setPreviewState('default');
    }, [openPicker, setPreviewState]);

    const handleClosePicker = useCallback(() => {
        setSelected(null);
        setOpenPicker([false, false, false]);
    }, []);

    return {
        background,
        openPicker,
        selected,
        handleChangeComplete,
        handleOpenPicker,
        handleClosePicker,
    };
};
