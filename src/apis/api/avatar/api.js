import axios from 'axios';
import * as Sentry from '@sentry/react';
import { is4xxError } from '../../services/create/utils';

/**
 * 커스텀 아바타 업로드
 * @param {string} shopId - 쇼핑몰 ID
 * @param {Object} avatarData - 아바타 데이터
 * @param {File} avatarData.profileImage - 프로필 이미지 (PNG, 필수)
 * @param {File} avatarData.floatingButtonImage - 플로팅 버튼 이미지 (GIF/PNG/dotLottie, 필수)
 * @param {string} avatarData.loadingAnimation - 로딩 애니메이션 선택 ('bubble1'~'bubble4' 또는 'direct-upload')
 * @param {File} [avatarData.expandedImage] - 확장형 로딩 애니메이션 (GIF, direct-upload일 때 필수)
 * @param {File} [avatarData.collapsedImage] - 축소형 로딩 애니메이션 (GIF, direct-upload일 때 선택)
 * @returns {Promise<Object>} - { success: boolean, avatarId: string, message: string }
 */
export const uploadCustomAvatar = async (shopId, avatarData) => {
  console.log('[API] uploadCustomAvatar called with:', {
    shopId,
    avatarData: {
      profileImage: avatarData.profileImage?.name,
      floatingButtonImage: avatarData.floatingButtonImage?.name,
      loadingAnimation: avatarData.loadingAnimation,
      expandedImage: avatarData.expandedImage?.name,
      collapsedImage: avatarData.collapsedImage?.name,
    }
  });

  try {
    // FormData 생성
    const formData = new FormData();
    
    // shopId 추가
    formData.append('shopId', shopId);
    console.log('[API] Added shopId:', shopId);
    
    // 프로필 이미지 추가 (필수)
    if (avatarData.profileImage) {
      formData.append('profileImage', avatarData.profileImage);
      console.log('[API] Added profileImage:', avatarData.profileImage.name);
    }
    
    // 플로팅 버튼 이미지 추가 (필수)
    if (avatarData.floatingButtonImage) {
      formData.append('floatingImage', avatarData.floatingButtonImage);
      console.log('[API] Added floatingImage:', avatarData.floatingButtonImage.name);
    }
    
    // 로딩 애니메이션 설정
    const isDirectUpload = avatarData.loadingAnimation === 'direct-upload';
    formData.append('useCustomLoadingAnimation', isDirectUpload.toString());
    console.log('[API] useCustomLoadingAnimation:', isDirectUpload);
    
    if (isDirectUpload) {
      // 직접 업로드: GIF 파일들 추가
      if (avatarData.expandedImage) {
        formData.append('loadingExpandImage', avatarData.expandedImage);
        console.log('[API] Added loadingExpandImage:', avatarData.expandedImage.name);
      }
      if (avatarData.collapsedImage) {
        formData.append('loadingShrinkImage', avatarData.collapsedImage);
        console.log('[API] Added loadingShrinkImage:', avatarData.collapsedImage.name);
      }
    } else {
      // 미리 정의된 애니메이션: 타입 선택
      formData.append('predefinedLoadingAnimationType', avatarData.loadingAnimation);
      console.log('[API] Added predefinedLoadingAnimationType:', avatarData.loadingAnimation);
    }
    
    // Vite proxy를 사용하기 위해 상대 경로로 요청
    const apiUrl = '/api/v1/avatar/upload-avatar';
    console.log('[API] Calling API:', apiUrl);
    console.log('[API] Using Vite proxy - will be forwarded to localhost:3006');
    
    // API 호출
    const response = await axios.post(
      apiUrl,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    
    console.log('[API] Response received:', response.data);
    return response.data;
  } catch (error) {
    console.error('[API] ❌ Error uploading custom avatar:', error);
    if (error.response) {
      console.error('[API] Response status:', error.response.status);
      console.error('[API] Response data:', error.response.data);
    }
    !is4xxError(error) && Sentry.captureException(error);
    throw error;
  }
};

