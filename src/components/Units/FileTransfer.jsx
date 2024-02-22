import unitsStyle from '../../style/units.module.css';

export const FileDownload = () => {
    return (
        <div className={unitsStyle.FileTransfer__Download__Background}>
            <div className={unitsStyle.FileTransfer__Download__Left}>
                <img src='/img/units/filetransfer-file.png' width={24} />
                <div className='spacing-16' />
                <p className='h5 fc-gray-600'>template.xlsx</p>
            </div>
            <button className={unitsStyle.FileTransfer__Download__Button}>
                <p className='h6 fc-gray-600'>템플릿 다운로드</p>
            </button>
        </div>
    )
};

export const FileUpload = (props) => {
    const { acceptable, isLoading = false } = props;

    return (
        <div className={unitsStyle.FileTransfer__Upload__Container}>
            <div className={unitsStyle.FileTransfer__Upload__Background}>
                <label htmlFor='uploadedfile' style={{textAlign: 'center'}}>
                    <img src='/img/units/filetransfer-upload.png' width={104} className='pointer'/>
                    <div className='spacing-24' />
                    {
                        isLoading ?
                        <p className='h6 fc-gray-600'>파일 업로드 중이에요</p> :
                        <p className='h6 fc-gray-600'>
                            <span className='h6 fc-prim-800'>버튼을 클릭</span>
                            하여 파일을 업로드 해주세요
                        </p>
                    }
                </label>
                <input type='file' id='uploadedfile' name='uploadedfile' accept={acceptable} className='hide' />
            </div>
            <div className='spacing-16' />
            <p className='h7 fc-gray-600'>*확장자는 {acceptable} 만 가능합니다</p>
        </div>
    )
}