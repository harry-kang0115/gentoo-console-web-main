import React from 'react';
import styles from '../../style/units.module.css';

const ProgressCircle = (props) => {
    const { 
      percentage = 0, 
      size = 50, 
      strokeWidth = 7.5, 
      color = '#0CBD48', 
      backgroundColor = '#e1e1e1', 
      textVisible = true,
      textSize = 'default'
    } = props;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div 
      className={styles.ProgressCircle__Container}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        style={{ transform: 'rotate(-90deg)' }}
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 500ms ease-in-out 1ms'
          }}
        />
      </svg>
      {/* Percentage text in the center */}
      {textVisible && (
        <div className={styles.ProgressCircle__Text}>
          {
            textSize === 'default' ? (
              <p className='h14 fc-gray-700'>{Math.round(percentage)}%</p>
            ) : (
              <p 
                className='h14 fc-gray-700'
                style={{ 
                  fontSize: '9px',
                  lineHeight: '10.8px',
                  letterSpacing: '-0.225px',
                  fontWeight: '600'
                }}
              >{Math.round(percentage)}%</p>
            )
          }
        </div>
      )}
    </div>
  );
};

export default ProgressCircle; 