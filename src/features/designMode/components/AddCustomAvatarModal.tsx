import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '@/components/Units/Modal';
import Toast from '@/components/Units/Toast';
import addCustomAvatarModalStyle from '../styles/addCustomAvatarModal.module.scss';
import { LoadingAnimationSelect, type AnimationOption } from '@/components/console/avatar';

interface AddCustomAvatarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (avatarData: {
    profileImage: File | null;
    floatingButtonImage: File | null;
    loadingAnimation: string;
    expandedImage?: File | null;
    collapsedImage?: File | null;
  }) => Promise<void> | void;
  partnerType: string;
}

export const AddCustomAvatarModal = ({
  isOpen,
  onClose,
  onAdd,
  partnerType,
}: AddCustomAvatarModalProps) => {
  const { t } = useTranslation();
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [floatingButtonImage, setFloatingButtonImage] = useState<File | null>(null);
  const [selectedLoadingAnimation, setSelectedLoadingAnimation] = useState<string | undefined>(undefined);
  const [expandedImage, setExpandedImage] = useState<File | null>(null);
  const [collapsedImage, setCollapsedImage] = useState<File | null>(null);
  const [isSuccessToastVisible, setIsSuccessToastVisible] = useState(false);
  const [isErrorToastVisible, setIsErrorToastVisible] = useState(false);
  const [isFormatErrorToastVisible, setIsFormatErrorToastVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const profileInputRef = useRef<HTMLInputElement>(null);
  const floatingInputRef = useRef<HTMLInputElement>(null);
  const expandedInputRef = useRef<HTMLInputElement>(null);
  const collapsedInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}kb`;
    return `${Math.round(bytes / (1024 * 1024))}mb`;
  };

  // File validation constants
  const MAX_PROFILE_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
  const MAX_FLOATING_BUTTON_SIZE = 2 * 1024 * 1024; // 2MB
  const MIN_LOADING_ANIMATION_SIZE = 50 * 1024; // 50KB
  const MAX_LOADING_ANIMATION_SIZE = 2 * 1024 * 1024; // 2MB
  const PROFILE_IMAGE_SIZE = { width: 256, height: 256 };
  const FLOATING_BUTTON_SIZE = { width: 250, height: 250 };
  const EXPANDED_ANIMATION_SIZE = { width: 640, height: 284 };
  const COLLAPSED_ANIMATION_SIZE = { width: 640, height: 84 };

  // Validate image dimensions
  const validateImageDimensions = (file: File, expectedWidth: number, expectedHeight: number): Promise<boolean> => {
    return new Promise((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const isValid = img.width === expectedWidth && img.height === expectedHeight;
        resolve(isValid);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(false);
      };
      img.src = objectUrl;
    });
  };

  // Validate GIF animation duration and loop
  const validateGifAnimation = (file: File): Promise<{ isValid: boolean; duration: number; isLoop: boolean }> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const bytes = new Uint8Array(arrayBuffer);
          let offset = 0;
          
          // Check GIF signature (GIF87a or GIF89a)
          const signature = String.fromCharCode(...bytes.slice(0, 6));
          if (signature !== 'GIF87a' && signature !== 'GIF89a') {
            resolve({ isValid: false, duration: 0, isLoop: false });
            return;
          }

          offset = 6; // Skip GIF signature
          
          // Skip Logical Screen Descriptor (7 bytes)
          offset += 7;
          
          // Check for Global Color Table
          const packed = bytes[offset - 1];
          if (packed & 0x80) {
            // Global Color Table exists
            const colorTableSize = 2 << (packed & 0x07);
            offset += colorTableSize * 3;
          }

          let totalDuration = 0;
          let isLoop = false;
          let hasLoopExtension = false;
          let frameCount = 0;
          const maxDuration = 7000; // 7 seconds in milliseconds

          // Parse blocks
          while (offset < bytes.length) {
            const blockType = bytes[offset];
            
            if (blockType === 0x21) {
              // Extension block
              offset++;
              const extensionType = bytes[offset];
              offset++;
              
              if (extensionType === 0xF9) {
                // Graphic Control Extension
                const blockSize = bytes[offset];
                if (blockSize === 4) {
                  offset++; // Skip block size
                  offset++; // Skip packed fields
                  
                  // Read delay time (in 1/100 seconds, little-endian)
                  const delayTime = bytes[offset] | (bytes[offset + 1] << 8);
                  // delayTime이 0이면 기본값 10 (100ms)로 처리
                  const frameDelay = delayTime === 0 ? 10 : delayTime * 10;
                  totalDuration += frameDelay; // Convert to milliseconds
                  offset += 2;
                  offset++; // Skip transparent color index
                  offset++; // Skip terminator
                } else {
                  offset += blockSize + 1; // Skip block and terminator
                }
              } else if (extensionType === 0xFF) {
                // Application Extension
                const blockSize = bytes[offset];
                if (blockSize >= 11) {
                  offset++; // Skip block size
                  
                  // Check for NETSCAPE2.0 extension
                  const appId = String.fromCharCode(...bytes.slice(offset, offset + 11));
                  
                  if (appId === 'NETSCAPE2.0') {
                    hasLoopExtension = true;
                    offset += 11;
                    const dataSize = bytes[offset];
                    if (dataSize === 3) {
                      offset++; // Skip data size
                      offset++; // Skip sub-block identifier (0x01)
                      // Read loop count (little-endian)
                      const loopCount = bytes[offset] | (bytes[offset + 1] << 8);
                      isLoop = loopCount === 0; // 0 means infinite loop
                      offset += 2;
                      offset++; // Skip terminator
                    } else {
                      // Skip other data
                      offset += dataSize;
                      while (offset < bytes.length && bytes[offset] !== 0) {
                        offset += bytes[offset] + 1;
                      }
                      if (offset < bytes.length) offset++; // Skip terminator
                    }
                  } else {
                    // Skip other application extensions
                    offset += blockSize;
                    while (offset < bytes.length && bytes[offset] !== 0) {
                      const subBlockSize = bytes[offset];
                      offset += subBlockSize + 1;
                    }
                    if (offset < bytes.length) offset++; // Skip terminator
                  }
                } else {
                  offset += blockSize + 1;
                }
              } else {
                // Skip other extensions
                const blockSize = bytes[offset];
                offset += blockSize + 1;
                while (offset < bytes.length && bytes[offset] !== 0) {
                  const subBlockSize = bytes[offset];
                  offset += subBlockSize + 1;
                }
                if (offset < bytes.length) offset++; // Skip terminator
              }
            } else if (blockType === 0x2C) {
              // Image Descriptor - count as a frame
              frameCount++;
              offset += 9; // Skip image descriptor
              
              // Check for Local Color Table
              if (offset < bytes.length) {
                const packed = bytes[offset - 1];
                if (packed & 0x80) {
                  const colorTableSize = 2 << (packed & 0x07);
                  offset += colorTableSize * 3;
                }
              }
              
              // Skip LZW minimum code size
              if (offset < bytes.length) {
                offset++;
                
                // Skip image data sub-blocks
                while (offset < bytes.length && bytes[offset] !== 0) {
                  const subBlockSize = bytes[offset];
                  offset += subBlockSize + 1;
                }
                if (offset < bytes.length) offset++; // Skip terminator
              }
            } else if (blockType === 0x3B) {
              // Trailer - end of GIF
              break;
            } else {
              // Unknown block, skip
              offset++;
            }
          }

          // If no frames found, assume it's a static image (valid)
          if (frameCount === 0 || totalDuration === 0) {
            resolve({ isValid: true, duration: 0, isLoop: false });
            return;
          }

          // Loop 검증 완화: NETSCAPE2.0 확장이 없으면 기본적으로 loop로 간주 (브라우저 기본 동작)
          // 확장이 있고 loop count가 0이면 무한 반복 (valid)
          // 확장이 있지만 loop count가 0이 아니면 유한 반복이지만 애니메이션이므로 valid
          const isValid = totalDuration <= maxDuration && (hasLoopExtension ? isLoop : true);
          resolve({ isValid, duration: totalDuration, isLoop: hasLoopExtension ? isLoop : true });
        } catch (error) {
          console.error('Error validating GIF animation:', error);
          resolve({ isValid: false, duration: 0, isLoop: false });
        }
      };
      
      reader.onerror = () => {
        resolve({ isValid: false, duration: 0, isLoop: false });
      };
      
      reader.readAsArrayBuffer(file);
    });
  };

  // Loading animation options - TODO: Replace with actual API data
  // Note: liquid_sm 04 3 should be used for bubble previews based on Figma design
  // Figma node: 2108:98161 shows liquid_sm04 3 image (152px x 20px)
  const loadingAnimationOptions: AnimationOption[] = [
    { id: 'bubble1', label: 'bubble1', dotColor: '#3B82F6', thumbnail: '/assets/animations/bubble1_loading_s.gif' },
    { id: 'bubble2', label: 'bubble2', dotColor: '#6B7280', thumbnail: '/assets/animations/bubble2_loading_s.gif' },
    { id: 'bubble3', label: 'bubble3', dotColor: '#6B7280', thumbnail: '/assets/animations/bubble3_loading_s.gif' },
    { id: 'bubble4', label: 'bubble4', dotColor: '#6B7280', thumbnail: '/assets/animations/bubble4_loading_s.gif' },
  ];

  const handleProfileImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type (PNG only)
    if (!file.type.includes('png')) {
      setErrorMessage('PNG 형식의 파일만 가능합니다.');
      setIsFormatErrorToastVisible(true);
      if (profileInputRef.current) profileInputRef.current.value = '';
      return;
    }

    // Check file size (max 2MB)
    if (file.size > MAX_PROFILE_IMAGE_SIZE) {
      setErrorMessage('파일의 최대 크기는 2MB입니다.');
      setIsFormatErrorToastVisible(true);
      if (profileInputRef.current) profileInputRef.current.value = '';
      return;
    }

    setProfileImage(file);
  };

  const handleFloatingButtonImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type (GIF, PNG, or dotLottie)
    const isValidType = 
      file.type.includes('gif') || 
      file.type.includes('png') || 
      file.name.toLowerCase().endsWith('.lottie');
    if (!isValidType) {
      setErrorMessage('GIF, PNG, dotLottie 형식의 파일만 가능합니다.');
      setIsFormatErrorToastVisible(true);
      if (floatingInputRef.current) floatingInputRef.current.value = '';
      return;
    }

    // Check file size (max 2MB)
    if (file.size > MAX_FLOATING_BUTTON_SIZE) {
      setErrorMessage('파일의 최대 크기는 2MB입니다.');
      setIsFormatErrorToastVisible(true);
      if (floatingInputRef.current) floatingInputRef.current.value = '';
      return;
    }

    setFloatingButtonImage(file);
  };

  const handleExpandedImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type (GIF only)
    if (!file.type.includes('gif')) {
      setErrorMessage('GIF 형식의 파일만 가능합니다.');
      setIsFormatErrorToastVisible(true);
      if (expandedInputRef.current) expandedInputRef.current.value = '';
      return;
    }

    // Check file size (min 50KB)
    if (file.size < MIN_LOADING_ANIMATION_SIZE) {
      setErrorMessage('파일의 최소 크기는 50KB입니다.');
      setIsFormatErrorToastVisible(true);
      if (expandedInputRef.current) expandedInputRef.current.value = '';
      return;
    }

    // Check file size (max 2MB)
    if (file.size > MAX_LOADING_ANIMATION_SIZE) {
      setErrorMessage('파일의 최대 크기는 2MB입니다.');
      setIsFormatErrorToastVisible(true);
      if (expandedInputRef.current) expandedInputRef.current.value = '';
      return;
    }

    setExpandedImage(file);
  };

  const handleCollapsedImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type (GIF only)
    if (!file.type.includes('gif')) {
      setErrorMessage('GIF 형식의 파일만 가능합니다.');
      setIsFormatErrorToastVisible(true);
      if (collapsedInputRef.current) collapsedInputRef.current.value = '';
      return;
    }

    // Check file size (min 50KB)
    if (file.size < MIN_LOADING_ANIMATION_SIZE) {
      setErrorMessage('파일의 최소 크기는 50KB입니다.');
      setIsFormatErrorToastVisible(true);
      if (collapsedInputRef.current) collapsedInputRef.current.value = '';
      return;
    }

    // Check file size (max 2MB)
    if (file.size > MAX_LOADING_ANIMATION_SIZE) {
      setErrorMessage('파일의 최대 크기는 2MB입니다.');
      setIsFormatErrorToastVisible(true);
      if (collapsedInputRef.current) collapsedInputRef.current.value = '';
      return;
    }

    setCollapsedImage(file);
  };

  const handleAdd = async () => {
    const isDirectUpload = selectedLoadingAnimation === 'direct-upload';

    console.log('[AddCustomAvatarModal] handleAdd called', {
      profileImage: !!profileImage,
      floatingButtonImage: !!floatingButtonImage,
      selectedLoadingAnimation,
      isDirectUpload,
      expandedImage: !!expandedImage,
      collapsedImage: !!collapsedImage,
    });

    if (
      profileImage &&
      floatingButtonImage &&
      selectedLoadingAnimation !== undefined &&
      (isDirectUpload ? expandedImage && collapsedImage : true)
    ) {
      try {
        console.log('[AddCustomAvatarModal] Calling onAdd...');
        
        // Call the onAdd callback - it should return a promise or handle success/error
        const result = onAdd({
          profileImage,
          floatingButtonImage,
          loadingAnimation: isDirectUpload
            ? 'direct-upload'
            : selectedLoadingAnimation,
          expandedImage: isDirectUpload ? expandedImage : null,
          collapsedImage: isDirectUpload ? collapsedImage : null,
        });
        
        // If onAdd returns a promise, wait for it
        if (result && typeof result.then === 'function') {
          console.log('[AddCustomAvatarModal] Waiting for onAdd promise...');
          await result;
          console.log('[AddCustomAvatarModal] onAdd completed successfully');
        }
        
        // Show success toast and close modal simultaneously
        setIsSuccessToastVisible(true);
        handleClose();
      } catch (error) {
        // Show error toast
        console.error('[AddCustomAvatarModal] Error in handleAdd:', error);
        setIsErrorToastVisible(true);
      }
    } else {
      console.warn('[AddCustomAvatarModal] Validation failed:', {
        hasProfileImage: !!profileImage,
        hasFloatingButtonImage: !!floatingButtonImage,
        hasLoadingAnimation: selectedLoadingAnimation !== undefined,
        isDirectUpload,
        hasExpandedImage: !!expandedImage,
        hasCollapsedImage: !!collapsedImage,
      });
    }
  };

  const handleClose = () => {
    setProfileImage(null);
    setFloatingButtonImage(null);
    setSelectedLoadingAnimation(undefined);
    setExpandedImage(null);
    setCollapsedImage(null);
    onClose();
  };

  const handleGuideLinkClick = () => {
    if (partnerType === 'gentoo') {
      window.open(
        'https://gentoo.gitbook.io/gentoo/self-hosted/tutorial/design/custom',
        '_blank',
      );
    } else {
      window.open('https://gentoo.gitbook.io/gentoo/tutorial/design/custom', '_blank');
    }
  };

  const isDirectUploadSelected = selectedLoadingAnimation === 'direct-upload';

  const isFormValid =
    profileImage &&
    floatingButtonImage &&
    selectedLoadingAnimation !== undefined &&
    (isDirectUploadSelected ? expandedImage && collapsedImage : true);

  const footer = (
    <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__Footer}>
      <button
        type='button'
        className={addCustomAvatarModalStyle.AddCustomAvatarModal__CancelButton}
        onClick={handleClose}
      >
        <p className='h6 fc-gray-600'>{t('designMode.addCustomAvatarModal.cancel')}</p>
      </button>
      <button
        type='button'
        className={`${addCustomAvatarModalStyle.AddCustomAvatarModal__AddButton} ${
          !isFormValid ? addCustomAvatarModalStyle.AddCustomAvatarModal__AddButton__disabled : ''
        }`}
        onClick={handleAdd}
        disabled={!isFormValid}
      >
        <p className='h6 fc-white'>
          {t('designMode.addCustomAvatarModal.add')}
        </p>
      </button>
    </div>
  );

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title={
          <span className='h4 fc-gray-700' style={{ fontWeight: 700 }}>
            {t('designMode.addCustomAvatarModal.title')}
          </span>
        }
        width='550px'
        height='auto'
        footer={footer}
        headerChildren={null}
        showCloseButton={false}
      >
        <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__Content}>
        {/* Profile Image Section */}
        <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__InputSection}>
          <div className={`${addCustomAvatarModalStyle.AddCustomAvatarModal__Label} ${addCustomAvatarModalStyle.AddCustomAvatarModal__Label__profileImage}`}>
            <p className='h6 fc-gray-700'>{t('designMode.addCustomAvatarModal.profileImage')}</p>
            <p className='h6 fc-warning'>{t('designMode.addCustomAvatarModal.required')}</p>
          </div>
          <button
            type='button'
            className={addCustomAvatarModalStyle.AddCustomAvatarModal__UploadButton}
            onClick={() => profileInputRef.current?.click()}
          >
            <p className='h6 fc-gray-700'>{t('designMode.addCustomAvatarModal.fileUpload')}</p>
          </button>
          <input
            ref={profileInputRef}
            type='file'
            accept='image/png'
            style={{ display: 'none' }}
            onChange={handleProfileImageChange}
          />
        </div>
        {profileImage && (
          <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfoSection}>
            <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfo}>
              <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfoLeft}>
                <img
                  src='/img/chatPreview/article.svg'
                  width={24}
                  height={24}
                  alt='file'
                  className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileIcon}
                />
                <p title={profileImage.name}>
                  {profileImage.name.length > 20
                    ? `${profileImage.name.substring(0, 20)}...`
                    : profileImage.name}
                </p>
              </div>
              <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfoRight}>
                <p>{formatFileSize(profileImage.size)}</p>
                <img
                  src='/img/units/close.png'
                  width={16}
                  height={16}
                  alt='close'
                  className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileClose}
                  onClick={() => {
                    setProfileImage(null);
                    if (profileInputRef.current) {
                      profileInputRef.current.value = '';
                    }
                  }}
                />
              </div>
            </div>
          </div>
        )}

        <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__Divider} />

        {/* Floating Button Image Section */}
        <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__InputSection}>
          <div
            className={addCustomAvatarModalStyle.AddCustomAvatarModal__Label}
            style={{ minWidth: '216px' }}
          >
            <p className='h6 fc-gray-700'>
              {t('designMode.addCustomAvatarModal.floatingButtonImage')}
            </p>
            <p className='h6 fc-warning'>{t('designMode.addCustomAvatarModal.required')}</p>
          </div>
          <button
            type='button'
            className={addCustomAvatarModalStyle.AddCustomAvatarModal__UploadButton}
            onClick={() => floatingInputRef.current?.click()}
          >
            <p className='h6 fc-gray-700'>{t('designMode.addCustomAvatarModal.fileUpload')}</p>
          </button>
          <input
            ref={floatingInputRef}
            type='file'
            accept='image/gif,image/png,.lottie'
            style={{ display: 'none' }}
            onChange={handleFloatingButtonImageChange}
          />
        </div>
        {floatingButtonImage && (
          <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfoSection}>
            <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfo}>
              <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfoLeft}>
                <img
                  src='/img/chatPreview/article.svg'
                  width={24}
                  height={24}
                  alt='file'
                  className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileIcon}
                />
                <p title={floatingButtonImage.name}>
                  {floatingButtonImage.name.length > 20
                    ? `${floatingButtonImage.name.substring(0, 20)}...`
                    : floatingButtonImage.name}
                </p>
              </div>
              <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfoRight}>
                <p>{formatFileSize(floatingButtonImage.size)}</p>
                <img
                  src='/img/units/close.png'
                  width={16}
                  height={16}
                  alt='close'
                  className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileClose}
                  onClick={() => {
                    setFloatingButtonImage(null);
                    if (floatingInputRef.current) {
                      floatingInputRef.current.value = '';
                    }
                  }}
                />
              </div>
            </div>
          </div>
        )}

        <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__Divider} />

        {/* Loading Animation Section */}
        <div
          className={`${addCustomAvatarModalStyle.AddCustomAvatarModal__InputSection} ${addCustomAvatarModalStyle.AddCustomAvatarModal__InputSection__loadingAnimation}`}
        >
          <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__Label}>
            <p className='h6 fc-gray-700'>
              {t('designMode.addCustomAvatarModal.loadingAnimation')}
            </p>
            <p className='h6 fc-warning'>{t('designMode.addCustomAvatarModal.required')}</p>
          </div>
          <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__DropdownWrapper}>
            <LoadingAnimationSelect
              value={selectedLoadingAnimation}
              onChange={(id) => {
                setSelectedLoadingAnimation(id);
                // 직접 업로드가 아닌 경우 확장형/축소형 이미지 초기화
                if (id !== 'direct-upload') {
                  setExpandedImage(null);
                  setCollapsedImage(null);
                }
              }}
              onCreateNew={() => {
                // 직접 업로드 옵션 선택 처리
                setSelectedLoadingAnimation('direct-upload');
              }}
              options={loadingAnimationOptions}
              required={true}
              placeholder={t('designMode.addCustomAvatarModal.select')}
              directUploadLabel={t('designMode.addCustomAvatarModal.directUpload').replace('+ ', '').trim()}
            />
          </div>
        </div>

        {/* Direct Upload Fields - Show when "+ 직접 업로드" is selected */}
        {isDirectUploadSelected && (
          <>
            <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__InputSection}>
              <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__Label}>
                <p className='h6 fc-gray-700'>{t('designMode.addCustomAvatarModal.expandedImage')}</p>
                <p className='h6 fc-warning'>{t('designMode.addCustomAvatarModal.required')}</p>
              </div>
              <button
                type='button'
                className={addCustomAvatarModalStyle.AddCustomAvatarModal__UploadButton}
                onClick={() => expandedInputRef.current?.click()}
              >
                <p className='h6 fc-gray-700'>{t('designMode.addCustomAvatarModal.fileUpload')}</p>
              </button>
              <input
                ref={expandedInputRef}
                type='file'
                accept='image/gif'
                style={{ display: 'none' }}
                onChange={handleExpandedImageChange}
              />
            </div>
            {expandedImage && (
              <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfoSection}>
                <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfo}>
                  <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfoLeft}>
                    <img
                      src='/img/chatPreview/article.svg'
                      width={24}
                      height={24}
                      alt='file'
                      className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileIcon}
                    />
                    <p title={expandedImage.name}>
                      {expandedImage.name.length > 20
                        ? `${expandedImage.name.substring(0, 20)}...`
                        : expandedImage.name}
                    </p>
                  </div>
                  <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfoRight}>
                    <p>{formatFileSize(expandedImage.size)}</p>
                    <img
                      src='/img/units/close.png'
                      width={16}
                      height={16}
                      alt='close'
                      className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileClose}
                      onClick={() => {
                        setExpandedImage(null);
                        if (expandedInputRef.current) {
                          expandedInputRef.current.value = '';
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__InputSection}>
              <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__Label}>
                <p className='h6 fc-gray-700'>{t('designMode.addCustomAvatarModal.collapsedImage')}</p>
                <p className='h6 fc-warning'>{t('designMode.addCustomAvatarModal.required')}</p>
              </div>
              <button
                type='button'
                className={addCustomAvatarModalStyle.AddCustomAvatarModal__UploadButton}
                onClick={() => collapsedInputRef.current?.click()}
              >
                <p className='h6 fc-gray-700'>{t('designMode.addCustomAvatarModal.fileUpload')}</p>
              </button>
              <input
                ref={collapsedInputRef}
                type='file'
                accept='image/gif'
                style={{ display: 'none' }}
                onChange={handleCollapsedImageChange}
              />
            </div>
            {collapsedImage && (
              <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfoSection}>
                <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfo}>
                  <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfoLeft}>
                    <img
                      src='/img/chatPreview/article.svg'
                      width={24}
                      height={24}
                      alt='file'
                      className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileIcon}
                    />
                    <p title={collapsedImage.name}>
                      {collapsedImage.name.length > 20
                        ? `${collapsedImage.name.substring(0, 20)}...`
                        : collapsedImage.name}
                    </p>
                  </div>
                  <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileInfoRight}>
                    <p>{formatFileSize(collapsedImage.size)}</p>
                    <img
                      src='/img/units/close.png'
                      width={16}
                      height={16}
                      alt='close'
                      className={addCustomAvatarModalStyle.AddCustomAvatarModal__FileClose}
                      onClick={() => {
                        setCollapsedImage(null);
                        if (collapsedInputRef.current) {
                          collapsedInputRef.current.value = '';
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Guide Text Section */}
        <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__GuideSection}>
          <img
            src='/img/units/error.png'
            width={24}
            height={24}
            alt='error'
            className={addCustomAvatarModalStyle.AddCustomAvatarModal__GuideIcon}
          />
          <div className={addCustomAvatarModalStyle.AddCustomAvatarModal__GuideText}>
            <p className='h6 fc-gray-700'>{t('designMode.addCustomAvatarModal.guideText')}</p>
            <ul className={addCustomAvatarModalStyle.AddCustomAvatarModal__GuideList}>
              <li className='h10 fc-gray-700'>
                {t('designMode.addCustomAvatarModal.guideLinkText')}{' '}
                <span
                  className={addCustomAvatarModalStyle.AddCustomAvatarModal__GuideLink}
                  onClick={handleGuideLinkClick}
                >
                  {t('designMode.addCustomAvatarModal.guideLink')}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      </Modal>
      {/* Success Toast - Outside modal for proper positioning */}
      {isSuccessToastVisible && (
        <div
          style={{
            position: 'fixed',
            bottom: '48px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10001,
            width: 'fit-content',
            height: 'fit-content',
          }}
        >
          <Toast
            status='success'
            message={t('designMode.addCustomAvatarModal.addSuccess')}
            isLinkable={false}
            isVisible={isSuccessToastVisible}
            setIsVisible={setIsSuccessToastVisible}
            hasCloseButton={false}
            autoHideDuration={5000}
          />
        </div>
      )}
      {/* Error Toast - Outside modal for proper positioning */}
      {isErrorToastVisible && (
        <div
          style={{
            position: 'fixed',
            bottom: '48px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10001,
            width: 'fit-content',
            height: 'fit-content',
          }}
        >
          <Toast
            status='error'
            message={t('designMode.addCustomAvatarModal.addFailed')}
            isLinkable={false}
            isVisible={isErrorToastVisible}
            setIsVisible={setIsErrorToastVisible}
            hasCloseButton={true}
            autoHideDuration={5000}
          />
        </div>
      )}
      {/* Format Error Toast */}
      {isFormatErrorToastVisible && (
        <div
          style={{
            position: 'fixed',
            bottom: '48px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10001,
            width: 'fit-content',
            height: 'fit-content',
          }}
        >
          <Toast
            status='error'
            message={errorMessage || t('designMode.addCustomAvatarModal.formatError')}
            isLinkable={false}
            isVisible={isFormatErrorToastVisible}
            setIsVisible={setIsFormatErrorToastVisible}
            hasCloseButton={true}
            autoHideDuration={5000}
          />
        </div>
      )}
    </>
  );
};

