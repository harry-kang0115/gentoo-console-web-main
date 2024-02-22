import { FileDownload, FileUpload } from "../components/Units/FileTransfer"
import Toast from "../components/Units/Toast"

const CompTest = () => {
    return (
        <div style={{width: '400px', background: '#fff', padding: '16px'}}>
            <FileDownload />
            <FileUpload />
        </div>
    )
}

export default CompTest