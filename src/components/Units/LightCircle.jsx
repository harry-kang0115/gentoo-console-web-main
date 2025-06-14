import React from 'react';
import styles from '../../style/lightCircle.module.css';

const LightCircle = (props) => {
  const { type } = props;
  const color = type === 'admin' ? 'green' : 'orange';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'absolute', top: -19, right: 10 }}>
      <div className={`${styles[`lightCircle__${color}`]}`} />
      <p style={{ fontSize: 12, color: type === 'admin' ? 'rgba(116, 193, 116, 0.7)' : 'rgba(228, 150, 6, 0.7)', fontWeight: 700 }}>{type === 'admin' ? '관리자 모드' : '사용자 모드'}</p>
    </div>
  );
};

export default LightCircle; 