import React from 'react'
import { CustomPicker } from 'react-color'
import { EditableInput, Hue, Saturation } from 'react-color/lib/components/common'
import tinycolor2 from 'tinycolor2';

export const CustomColorPicker = (props) => {
  
    const { hex, rgb, onChange } = props;

    const handleSaturationChange = (hsv) => {
        console.log("handleSaturationChange: hsv", hsv);
        const color = tinycolor2(hsv);
        onChange(color);
    }

    const styles = {
        hue: {
            width: 252,
            height: 16,
            position: 'relative',
            borderRadius: '3px',
            overflow: 'hidden',
        },
        input: {
            width: 215,
            height: 37,
            border: `1px solid #e1e1e1`,
            padding: '8px 16px',
            alignItems: 'center',
            borderRadius: '0 5px 5px 0',
            color: '#222',
            fontSize: '15px',
            fontStyle: 'normal',
            fontWeight: '400',
            lineHeight: '19px',
            letterSpacing: '-0.375px',
        },
        swatch: {
            width: 37,
            height: 37,
            background: hex,
            borderRadius: '5px 0 0 5px',
        },
    }
    return (
        <div style={{ display: 'flex', flexDirection: 'column', width: '300px', height: '292px', flexShrink: 0, borderRadius: '0 0 10px 10px', border: '1px solid #E1E1E1', background: '#FFF', boxShadow: '0px 4px 20px 0px rgba(0, 0, 0, 0.25)', alignItems: 'center' }}>
            <div style={{ display: 'flex', width: '100%', height: '183px', position: 'relative' }}>
                <Saturation 
                    hsl={ {h: 0, s: 0, l: 0} } 
                    hsv={ {h: 0, s: 0, v: 0} }
                    onChange={handleSaturationChange}
                />
            </div>
            <div className='spacing-24'/>
            <div style={ styles.hue }>
                <Hue 
                    hsl={ {h: 0, s: 0, l: 0} } 
                    onChange={ onChange } 
                />
            </div>
            <div className='spacing-16'/>
            <div style={{ display: 'flex' }}>
                <div style={ styles.swatch } />
                <EditableInput
                    style={{ input: styles.input }}
                    value={ hex }
                    onChange={ onChange }
                />
            </div>
        </div>
    )
}

export default CustomPicker(CustomColorPicker)